from django.db import transaction
from rest_framework.exceptions import ValidationError

from .models import Organization, OrganizationMember


@transaction.atomic
def create_organization_with_owner(
    *,
    owner,
    name: str,
    timezone: str = 'UTC',
    plan: str = Organization.Plan.FREE,
    subscription_status: str = Organization.SubscriptionStatus.ACTIVE,
    max_staff: int = 3,
    is_active: bool = True,
) -> Organization:
    organization = Organization.objects.create(
        name=name,
        timezone=timezone,
        plan=plan,
        subscription_status=subscription_status,
        max_staff=max_staff,
        is_active=is_active,
    )
    OrganizationMember.objects.create(
        organization=organization,
        user=owner,
        role=OrganizationMember.MemberRole.OWNER,
        is_active=True,
    )
    return organization


@transaction.atomic
def add_organization_member(
    *,
    organization: Organization,
    user,
    role: str = OrganizationMember.MemberRole.STAFF,
    is_active: bool = True,
) -> OrganizationMember:
    locked_org = Organization.objects.select_for_update().get(pk=organization.pk)

    if not locked_org.is_active:
        raise ValidationError("Cannot add members to an inactive organization.")

    existing_member = OrganizationMember.objects.filter(
        organization=locked_org,
        user=user,
    ).first()

    if existing_member is not None:
        if existing_member.is_active:
            raise ValidationError("This user is already an active member of this organization.")

        if is_active:
            active_members_count = OrganizationMember.objects.filter(
                organization=locked_org,
                is_active=True,
            ).count()
            if active_members_count >= locked_org.max_staff:
                raise ValidationError(
                    f"Maximum staff limit ({locked_org.max_staff}) reached for this organization."
                )

        existing_member.role = role
        existing_member.is_active = is_active
        existing_member.save(update_fields=['role', 'is_active', 'updated_at'])
        return existing_member

    if is_active:
        active_members_count = OrganizationMember.objects.filter(
            organization=locked_org,
            is_active=True,
        ).count()
        if active_members_count >= locked_org.max_staff:
            raise ValidationError(
                f"Maximum staff limit ({locked_org.max_staff}) reached for this organization."
            )

    return OrganizationMember.objects.create(
        organization=locked_org,
        user=user,
        role=role,
        is_active=is_active,
    )