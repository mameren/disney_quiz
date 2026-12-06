import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // libsql ships native bindings; load them with Node require instead of bundling.
  serverExternalPackages: ['@libsql/client', '@libsql/kysely-libsql', 'libsql'],
  // A stray lockfile in the user home dir confuses root inference; pin it to this project.
  outputFileTracingRoot: dirname(fileURLToPath(import.meta.url)),
};

export default nextConfig;
