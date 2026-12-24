"""Initial application wiring checks; business behavior belongs to project sprints."""

from django.test import SimpleTestCase


class NotificationsWiringTests(SimpleTestCase):
    def test_application_is_importable(self):
        from apps.notifications.apps import NotificationsConfig

        self.assertEqual(NotificationsConfig.name, "apps.notifications")
