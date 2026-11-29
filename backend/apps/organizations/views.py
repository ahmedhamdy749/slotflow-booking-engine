from django.shortcuts import get_object_or_404
from rest_framework import generics, permissions, viewsets

from .models import Organization, OrganizationMember
from .permissions import IsOrganizationMember, IsOrganizationOwner
from .serializers import OrganizationMemberSerializer, OrganizationSerializer


class OrganizationViewSet(viewsets.ModelViewSet):
    serializer_class = OrganizationSerializer
    lookup_field = 'slug'

    def get_queryset(self):
        user = self.request.user
        if not user or not user.is_authenticated:
            return Organization.objects.none()
        if user.is_superuser:
            return Organization.objects.all()
        return Organization.objects.filter(
            members__user=user,
            members__is_active=True,
            is_active=True,
        ).distinct()

    def get_permissions(self):
        if self.action == 'create':
            permission_classes = [permissions.IsAuthenticated]
        elif self.action in ['update', 'partial_update', 'destroy']:
            permission_classes = [permissions.IsAuthenticated, IsOrganizationOwner]
        else:
            permission_classes = [permissions.IsAuthenticated, IsOrganizationMember]
        return [permission() for permission in permission_classes]


class OrganizationMemberListCreateView(generics.ListCreateAPIView):
    serializer_class = OrganizationMemberSerializer

    def get_organization(self):
        return get_object_or_404(Organization, slug=self.kwargs['slug'], is_active=True)

    def get_queryset(self):
        organization = self.get_organization()
        return (
            OrganizationMember.objects.filter(organization=organization)
            .select_related('user', 'organization')
        )

    def get_permissions(self):
        if self.request.method == 'POST':
            permission_classes = [permissions.IsAuthenticated, IsOrganizationOwner]
        else:
            permission_classes = [permissions.IsAuthenticated, IsOrganizationMember]
        return [permission() for permission in permission_classes]

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['organization'] = self.get_organization()
        return context