class NoCacheApiMiddleware:
    """Prevent browsers from caching API responses.

    DRF doesn't set Cache-Control by default, and Chromium's heuristic
    caching can then serve a stale JSON response for an authenticated
    GET even after the underlying data has changed.
    """

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        response = self.get_response(request)
        if request.path.startswith("/api/"):
            response["Cache-Control"] = "no-store, no-cache, must-revalidate, max-age=0"
            response["Pragma"] = "no-cache"
        return response
