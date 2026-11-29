from datetime import timedelta

from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import ValidationError

from apps.organizations.models import Organization, OrganizationMember
from .models import Booking, Service


@transaction.atomic
def create_booking(
    *,
    organization: Organization,
    service: Service,
    client,
    start_time,
    staff=None,
    notes: str = '',
) -> Booking:
    locked_org = Organization.objects.select_for_update().get(pk=organization.pk)

    if not locked_org.is_active:
        raise ValidationError("This organization is currently inactive.")

    if locked_org.subscription_status != Organization.SubscriptionStatus.ACTIVE:
        raise ValidationError(
            f"Bookings cannot be created while subscription status is {locked_org.subscription_status}."
        )

    if service.organization_id != locked_org.pk:
        raise ValidationError("The selected service does not belong to this organization.")

    if not service.is_active:
        raise ValidationError("The selected service is currently inactive.")

    if start_time <= timezone.now():
        raise ValidationError("Booking start time must be in the future.")

    if staff is not None:
        is_valid_staff = OrganizationMember.objects.filter(
            organization=locked_org,
            user=staff,
            is_active=True,
        ).exists()
        if not is_valid_staff:
            raise ValidationError("The assigned staff member is not an active member of this organization.")

    end_time = start_time + timedelta(minutes=service.duration_minutes)

    overlapping_qs = (
        Booking.objects.select_for_update()
        .filter(
            organization=locked_org,
            start_time__lt=end_time,
            end_time__gt=start_time,
        )
        .exclude(status=Booking.Status.CANCELED)
    )

    if staff is not None:
        overlapping_qs = overlapping_qs.filter(staff=staff)
    else:
        overlapping_qs = overlapping_qs.filter(service=service)

    if overlapping_qs.exists():
        raise ValidationError("This time slot conflicts with an existing booking.")

    return Booking.objects.create(
        organization=locked_org,
        service=service,
        staff=staff,
        client=client,
        start_time=start_time,
        end_time=end_time,
        status=Booking.Status.PENDING,
        notes=notes,
    )