"""Initial application wiring checks; business behavior belongs to project sprints."""

from django.test import SimpleTestCase


class ReclamationsWiringTests(SimpleTestCase):
    def test_application_is_importable(self):
        from apps.reclamations.apps import ReclamationsConfig

        self.assertEqual(ReclamationsConfig.name, "apps.reclamations")
