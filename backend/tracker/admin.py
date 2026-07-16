from django.contrib import admin

from .models import AdCampaign, Client, DailyEntry, SeoEntry, Target, Task

admin.site.register(Client)
admin.site.register(Target)
admin.site.register(DailyEntry)
admin.site.register(SeoEntry)
admin.site.register(Task)
admin.site.register(AdCampaign)
