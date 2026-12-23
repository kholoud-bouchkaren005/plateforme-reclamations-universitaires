"""Initial application wiring checks; business behavior belongs to project sprints."""

from django.test import SimpleTestCase


class TraitementWiringTests(SimpleTestCase):
    def test_application_is_importable(self):
        from apps.traitement.apps import TraitementConfig

        self.assertEqual(TraitementConfig.name, "apps.traitement")
