"""Initial application wiring checks; business behavior belongs to project sprints."""

from django.test import SimpleTestCase


class RegroupementWiringTests(SimpleTestCase):
    def test_application_is_importable(self):
        from apps.regroupement.apps import RegroupementConfig

        self.assertEqual(RegroupementConfig.name, "apps.regroupement")
