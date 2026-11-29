from django.contrib.auth import get_user_model
from rest_framework import serializers

from .models import Organization, OrganizationMember
from .services import add_organization_member, create_organization_with_owner

User = get_user_model()


class OrganizationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Organization
        fields = [
            'id',
            'name',
            'slug',
            'timezone',
            'plan',
            'subscription_status',
            'max_staff',
            'is_active',
            'created_at',
            'updated_at',
        ]
        read_only_fields = [
            'id',
            'slug',
            'subscription_status',
            'created_at',
            'updated_at',
        ]

    def create(self, validated_data):
        request = self.context.get('request')
        owner = request.user
        return create_organization_with_owner(
            owner=owner,
            name=validated_data['name'],
            timezone=validated_data.get('timezone', 'UTC'),
            plan=validated_data.get('plan', Organization.Plan.FREE),
            max_staff=validated_data.get('max_staff'),
        )


class OrganizationMemberSerializer(serializers.ModelSerializer):
    user_email = serializers.EmailField(source='user.email', read_only=True)
    username = serializers.CharField(source='user.username', read_only=True)
    organization_name = serializers.CharField(source='organization.name', read_only=True)

    class Meta:
        model = OrganizationMember
        fields = [
            'id',
            'organization',
            'organization_name',
            'user',
            'user_email',
            'username',
            'role',
            'is_active',
            'joined_at',
        ]
        read_only_fields = [
            'id',
            'organization',
            'joined_at',
        ]

    def create(self, validated_data):
        organization = self.context['organization']
        return add_organization_member(
            organization=organization,
            user=validated_data['user'],
            role=validated_data.get('role', OrganizationMember.MemberRole.CLIENT),
        )