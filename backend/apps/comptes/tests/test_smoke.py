"""Initial application wiring checks; business behavior belongs to project sprints."""

from django.test import SimpleTestCase


class ComptesWiringTests(SimpleTestCase):
    def test_application_is_importable(self):
        from apps.comptes.apps import ComptesConfig

        self.assertEqual(ComptesConfig.name, "apps.comptes")
