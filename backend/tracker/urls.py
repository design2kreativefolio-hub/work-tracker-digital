from rest_framework.routers import DefaultRouter

from .views import AdCampaignViewSet, ClientViewSet, DailyEntryViewSet, SeoEntryViewSet, TargetViewSet, TaskViewSet

router = DefaultRouter()
router.register("clients", ClientViewSet, basename="client")
router.register("targets", TargetViewSet, basename="target")
router.register("daily", DailyEntryViewSet, basename="daily")
router.register("seo", SeoEntryViewSet, basename="seo")
router.register("tasks", TaskViewSet, basename="task")
router.register("ads", AdCampaignViewSet, basename="ad")

urlpatterns = router.urls
