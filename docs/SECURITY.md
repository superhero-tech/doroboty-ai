# Prototype data boundary

The prototype has no real authentication. Role-specific UI and local transitions organize the scenario. Treat all scenario data as visible to anyone who can use that local instance. The SQLite endpoint accepts local development requests on loopback only. Use synthetic data only.

Keep API keys, credentials, real CVs and private material out of all prototype storage, including SQLite and exports. Exports include source and recruiter notes that are hidden in parts of the interface. The `.doroboty` directory is ignored by Git and excluded from Vite file serving and participant packages.

Render imported text through React text nodes, validate imports with shared Zod schemas, reject unsupported versions, duplicate IDs, broken references and oversized files. Never overwrite an unreadable save automatically.
