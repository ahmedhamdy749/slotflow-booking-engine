from rest_framework.permissions import BasePermission

from .models import Organization, OrganizationMember


class IsOrganizationMember(BasePermission):
    """Allows access only to active members of the target organization."""

    def _get_organization(self, view, obj=None):
        if isinstance(obj, Organization):
            return obj
        if isinstance(obj, OrganizationMember):
            return obj.organization
        if hasattr(view, 'get_organization'):
            return view.get_organization()
        return None

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        if request.user.is_superuser:
            return True

        organization = self._get_organization(view)
        if organization is None:
            return True

        return OrganizationMember.objects.filter(
            organization=organization,
            user=request.user,
            is_active=True,
        ).exists()

    def has_object_permission(self, request, view, obj):
        if request.user.is_superuser:
            return True

        organization = self._get_organization(view, obj)
        if organization is None:
            return False

        return OrganizationMember.objects.filter(
            organization=organization,
            user=request.user,
            is_active=True,
        ).exists()


class IsOrganizationOwner(BasePermission):
    """Allows management actions only to organization owners."""

    def _get_organization(self, view, obj=None):
        if isinstance(obj, Organization):
            return obj
        if isinstance(obj, OrganizationMember):
            return obj.organization
        if hasattr(view, 'get_organization'):
            return view.get_organization()
        return None

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        if request.user.is_superuser:
            return True

        organization = self._get_organization(view)
        if organization is None:
            return True

        return OrganizationMember.objects.filter(
            organization=organization,
            user=request.user,
            role=OrganizationMember.MemberRole.OWNER,
            is_active=True,
        ).exists()

    def has_object_permission(self, request, view, obj):
        if request.user.is_superuser:
            return True

        organization = self._get_organization(view, obj)
        if organization is None:
            return False

        return OrganizationMember.objects.filter(
            organization=organization,
            user=request.user,
            role=OrganizationMember.MemberRole.OWNER,
            is_active=True,
        ).exists()