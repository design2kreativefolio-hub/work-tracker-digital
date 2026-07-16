from rest_framework import permissions, viewsets
from rest_framework.exceptions import PermissionDenied

from .models import AdCampaign, Client, DailyEntry, SeoEntry, Target, Task
from .serializers import (
    AdCampaignSerializer,
    ClientSerializer,
    DailyEntrySerializer,
    SeoEntrySerializer,
    TargetSerializer,
    TaskSerializer,
)


class ClientViewSet(viewsets.ModelViewSet):
    queryset = Client.objects.all()
    serializer_class = ClientSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class TargetViewSet(viewsets.ModelViewSet):
    queryset = Target.objects.select_related("client").all()
    serializer_class = TargetSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)


class OwnerScopedViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        # self.queryset is a single QuerySet instance shared by the whole
        # viewset class across every request in the process. Once it's
        # evaluated, Django caches the results on that same object, so
        # returning it directly would silently serve the first-ever
        # result forever. .all() clones it into a fresh, uncached queryset.
        qs = self.queryset.all()
        user = self.request.user
        if user.is_manager:
            return qs
        return qs.filter(owner=user)

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)

    def perform_update(self, serializer):
        instance = self.get_object()
        if instance.owner_id != self.request.user.id and not self.request.user.is_manager:
            raise PermissionDenied("You can only edit your own entries.")
        serializer.save()

    def perform_destroy(self, instance):
        if instance.owner_id != self.request.user.id and not self.request.user.is_manager:
            raise PermissionDenied("You can only delete your own entries.")
        instance.delete()


class DailyEntryViewSet(OwnerScopedViewSet):
    queryset = DailyEntry.objects.select_related("client", "owner").all()
    serializer_class = DailyEntrySerializer


class SeoEntryViewSet(OwnerScopedViewSet):
    queryset = SeoEntry.objects.select_related("client", "owner").all()
    serializer_class = SeoEntrySerializer


class TaskViewSet(OwnerScopedViewSet):
    queryset = Task.objects.select_related("client", "owner").all()
    serializer_class = TaskSerializer


class AdCampaignViewSet(OwnerScopedViewSet):
    queryset = AdCampaign.objects.select_related("client", "owner").all()
    serializer_class = AdCampaignSerializer
