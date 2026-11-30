const host = process.env.NEXT_PUBLIC_SUPABASE_URL ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname : undefined;
export default {
  poweredByHeader: false,
  images: { remotePatterns: host ? [{ protocol: 'https', hostname: host, pathname: '/storage/v1/object/public/**' }] : [] },
};
