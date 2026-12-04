# Self-hosted assets
- Resolve pointer imports to actual binaries only for self-hosted Vite builds; Lovable keeps native asset delivery, so the hosting runtime remains unchanged.
- Copy legacy database image paths from tracked local files after successful compilation and fail on missing images; existing PDFs retain separate build-time downloads, and packaging must never mask a compiler failure.