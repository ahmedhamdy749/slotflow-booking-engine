from datetime import timedelta
from decimal import Decimal

from django.contrib.auth import get_user_model
from django.urls import reverse
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from apps.organizations.models import Organization, OrganizationMember
from .models import Booking, Service

User = get_user_model()


class SlotFlowEngineTests(APITestCase):
    def setUp(self):
        self.owner = User.objects.create_user(
            username='owner_user',
            email='owner@example.com',
            password='StrongPassword123!',
            role=User.Role.OWNER,
        )
        self.outsider = User.objects.create_user(
            username='outsider_user',
            email='outsider@example.com',
            password='StrongPassword123!',
            role=User.Role.CLIENT,
        )

        self.org = Organization.objects.create(
            name='Alexandria Rehab Center',
            timezone='Africa/Cairo',
            plan=Organization.Plan.FREE,
            subscription_status=Organization.SubscriptionStatus.ACTIVE,
            max_staff=3,
        )
        OrganizationMember.objects.create(
            organization=self.org,
            user=self.owner,
            role=OrganizationMember.MemberRole.OWNER,
            is_active=True,
        )

        self.service = Service.objects.create(
            organization=self.org,
            name='Physical Therapy',
            description='60-minute session',
            duration_minutes=60,
            price=Decimal('400.00'),
            is_active=True,
        )

        self.bookings_url = reverse(
            'organization-bookings-list',
            kwargs={'org_slug': self.org.slug},
        )
        self.services_url = reverse(
            'organization-services-list',
            kwargs={'org_slug': self.org.slug},
        )
        self.members_url = reverse(
            'organization-members',
            kwargs={'slug': self.org.slug},
        )

    def _authenticate(self, user):
        token_url = reverse('token_obtain_pair')
        resp = self.client.post(
            token_url,
            {'username': user.username, 'password': 'StrongPassword123!'},
            format='json',
        )
        self.assertEqual(resp.status_code, status.HTTP_200_OK)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {resp.data['access']}")

    def test_prevents_overlapping_bookings(self):
        self._authenticate(self.owner)
        start_1 = (timezone.now() + timedelta(days=1)).replace(
            hour=11, minute=0, second=0, microsecond=0
        )
        start_2 = start_1 + timedelta(minutes=30)

        first_resp = self.client.post(
            self.bookings_url,
            {'service': self.service.id, 'start_time': start_1.isoformat()},
            format='json',
        )
        self.assertEqual(first_resp.status_code, status.HTTP_201_CREATED)

        conflict_resp = self.client.post(
            self.bookings_url,
            {'service': self.service.id, 'start_time': start_2.isoformat()},
            format='json',
        )
        self.assertEqual(conflict_resp.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(Booking.objects.count(), 1)

    def test_outsider_cannot_access_organization_services(self):
        self._authenticate(self.outsider)
        resp = self.client.get(self.services_url)
        self.assertEqual(resp.status_code, status.HTTP_403_FORBIDDEN)

    def test_enforces_max_staff_limit_on_free_plan(self):
        self._authenticate(self.owner)
        # owner is already 1 active member; add 2 more to reach max_staff=3
        for idx in range(2):
            member_user = User.objects.create_user(
                username=f'staff_{idx}',
                email=f'staff_{idx}@example.com',
                password='StrongPassword123!',
                role=User.Role.STAFF,
            )
            res = self.client.post(
                self.members_url,
                {'user': member_user.id, 'role': 'STAFF'},
                format='json',
            )
            self.assertEqual(res.status_code, status.HTTP_201_CREATED)

        extra_user = User.objects.create_user(
            username='staff_extra',
            email='staff_extra@example.com',
            password='StrongPassword123!',
            role=User.Role.STAFF,
        )
        over_limit_resp = self.client.post(
            self.members_url,
            {'user': extra_user.id, 'role': 'STAFF'},
            format='json',
        )
        self.assertEqual(over_limit_resp.status_code, status.HTTP_400_BAD_REQUEST)

    def test_rejects_booking_when_subscription_not_active(self):
        self._authenticate(self.owner)
        self.org.subscription_status = Organization.SubscriptionStatus.PAST_DUE
        self.org.save(update_fields=['subscription_status'])

        start_time = (timezone.now() + timedelta(days=2)).replace(
            hour=14, minute=0, second=0, microsecond=0
        )
        resp = self.client.post(
            self.bookings_url,
            {'service': self.service.id, 'start_time': start_time.isoformat()},
            format='json',
        )
        self.assertEqual(resp.status_code, status.HTTP_400_BAD_REQUEST)