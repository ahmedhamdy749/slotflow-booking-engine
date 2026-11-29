from django.shortcuts import get_object_or_404
from rest_framework import permissions, viewsets

from apps.organizations.models import Organization
from apps.organizations.permissions import IsOrganizationMember, IsOrganizationOwner
from .models import Booking, Service
from .serializers import BookingSerializer, ServiceSerializer


class ServiceViewSet(viewsets.ModelViewSet):
    serializer_class = ServiceSerializer

    def get_organization(self):
        return get_object_or_404(Organization, slug=self.kwargs['org_slug'], is_active=True)

    def get_queryset(self):
        organization = self.get_organization()
        return Service.objects.filter(organization=organization).select_related('organization')

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            permission_classes = [permissions.IsAuthenticated, IsOrganizationMember]
        else:
            permission_classes = [permissions.IsAuthenticated, IsOrganizationOwner]
        return [permission() for permission in permission_classes]

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['organization'] = self.get_organization()
        return context

    def perform_create(self, serializer):
        serializer.save(organization=self.get_organization())


class BookingViewSet(viewsets.ModelViewSet):
    serializer_class = BookingSerializer
    permission_classes = [permissions.IsAuthenticated, IsOrganizationMember]

    def get_organization(self):
        return get_object_or_404(Organization, slug=self.kwargs['org_slug'], is_active=True)

    def get_queryset(self):
        organization = self.get_organization()
        return (
            Booking.objects.filter(organization=organization)
            .select_related('organization', 'service', 'staff', 'client')
        )

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['organization'] = self.get_organization()
        return context
