"""Initial application wiring checks; business behavior belongs to project sprints."""

from django.test import SimpleTestCase


class ReferentielsWiringTests(SimpleTestCase):
    def test_application_is_importable(self):
        from apps.referentiels.apps import ReferentielsConfig

        self.assertEqual(ReferentielsConfig.name, "apps.referentiels")
