"""Initial application wiring checks; business behavior belongs to project sprints."""

from django.test import SimpleTestCase


class StatistiquesWiringTests(SimpleTestCase):
    def test_application_is_importable(self):
        from apps.statistiques.apps import StatistiquesConfig

        self.assertEqual(StatistiquesConfig.name, "apps.statistiques")
