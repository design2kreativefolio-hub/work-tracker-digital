from rest_framework import serializers

from .models import AdCampaign, Client, DailyEntry, SeoEntry, Target, Task


class ClientSerializer(serializers.ModelSerializer):
    class Meta:
        model = Client
        fields = ["id", "name", "created_at"]
        read_only_fields = ["id", "created_at"]


class TargetSerializer(serializers.ModelSerializer):
    client_name = serializers.CharField(source="client.name", read_only=True)

    class Meta:
        model = Target
        fields = ["id", "client", "client_name", "platform", "target", "notes", "updated_at"]
        read_only_fields = ["id", "client_name", "updated_at"]


class DailyEntrySerializer(serializers.ModelSerializer):
    client_name = serializers.CharField(source="client.name", read_only=True)
    owner_name = serializers.CharField(source="owner.full_name", read_only=True)

    class Meta:
        model = DailyEntry
        fields = [
            "id", "date", "client", "client_name", "platform", "description", "status",
            "link", "notes", "owner", "owner_name", "created_at",
        ]
        read_only_fields = ["id", "owner", "owner_name", "client_name", "created_at"]


class SeoEntrySerializer(serializers.ModelSerializer):
    client_name = serializers.CharField(source="client.name", read_only=True)
    owner_name = serializers.CharField(source="owner.full_name", read_only=True)

    class Meta:
        model = SeoEntry
        fields = [
            "id", "date", "client", "client_name", "seo_type", "qty", "description", "status",
            "link", "notes", "owner", "owner_name", "created_at",
        ]
        read_only_fields = ["id", "owner", "owner_name", "client_name", "created_at"]


class TaskSerializer(serializers.ModelSerializer):
    client_name = serializers.CharField(source="client.name", read_only=True)
    owner_name = serializers.CharField(source="owner.full_name", read_only=True)

    class Meta:
        model = Task
        fields = [
            "id", "task_code", "client", "client_name", "campaign", "platform", "task_type", "title", "brief",
            "priority", "assigned_to", "requested_by", "start_date", "due_date", "status", "pillar", "format",
            "language", "copy_status", "design_status", "approver", "publish_at", "cta", "hashtags", "revisions",
            "asset_link", "post_link", "budget", "kpi", "results", "notes", "invoice",
            "owner", "owner_name", "created_at", "updated_at",
        ]
        read_only_fields = ["id", "task_code", "owner", "owner_name", "client_name", "created_at", "updated_at"]


class AdCampaignSerializer(serializers.ModelSerializer):
    client_name = serializers.CharField(source="client.name", read_only=True)
    owner_name = serializers.CharField(source="owner.full_name", read_only=True)

    class Meta:
        model = AdCampaign
        fields = [
            "id", "client", "client_name", "platform", "campaign_name", "objective", "status",
            "start_date", "end_date", "budget", "amount_spent", "leads", "link", "notes",
            "owner", "owner_name", "created_at", "updated_at",
        ]
        read_only_fields = ["id", "owner", "owner_name", "client_name", "created_at", "updated_at"]
