from django.conf import settings
from django.contrib import admin
from django.http import JsonResponse
from django.urls import include, path
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView


def health(_request):
    return JsonResponse({"status": "ok"})


urlpatterns = [path("admin/", admin.site.urls), path("api/v1/health/", health, name="health")]
for app in (
    "comptes",
    "referentiels",
    "reclamations",
    "traitement",
    "notifications",
    "regroupement",
    "statistiques",
):
    urlpatterns.append(path("api/v1/", include(f"apps.{app}.api.urls")))
if settings.DEBUG:
    urlpatterns += [
        path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
        path("api/docs/", SpectacularSwaggerView.as_view(url_name="schema"), name="docs"),
    ]
