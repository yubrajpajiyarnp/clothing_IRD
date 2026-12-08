self.__BUILD_MANIFEST = {
  "/_error": [
    "static/chunks/pages/_error.js"
  ],
  "__rewrites": {
    "afterFiles": [
      {
        "source": "/uploads/:path*",
        "destination": "/api/media/:path*"
      }
    ],
    "beforeFiles": [
      {
        "source": "/uploads/receipts/:path*",
        "destination": "/api/media/receipts/:path*"
      }
    ],
    "fallback": []
  },
  "sortedPages": [
    "/_app",
    "/_error"
  ]
};self.__BUILD_MANIFEST_CB && self.__BUILD_MANIFEST_CB()