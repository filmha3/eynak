
import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

type CookieToSet = {
  name: string;
  value: string;
  options: CookieOptions;
};

export async function middleware(req: NextRequest) {
  let res = NextResponse.next({ request: req });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => req.cookies.getAll(),

        setAll: (list: CookieToSet[]) => {
          list.forEach(({ name, value }) => {
            req.cookies.set(name, value);
          });

          res = NextResponse.next({ request: req });

          list.forEach(({ name, value, options }) => {
            res.cookies.set(name, value, options);
          });
        },
      },
    }
  );

  // صفحه ورود ادمین بدون نیاز به احراز هویت
  if (req.nextUrl.pathname === '/admin/login') {
    return res;
  }

  // بررسی اعتبار نشست کاربر
  const {
    data: { user },
  } = await supabase.auth.getUser();

  let ok = false;

  if (user) {
    const { data } = await supabase
      .from('admins')
      .select('user_id')
      .eq('user_id', user.id)
      .maybeSingle();

    ok = !!data;
  }

  // جلوگیری از ورود کاربران غیرمجاز
  if (!ok) {
    return NextResponse.redirect(
      new URL('/admin/login', req.url)
    );
  }

  return res;
}

export const config = {
  matcher: ['/admin/:path*'],
};
