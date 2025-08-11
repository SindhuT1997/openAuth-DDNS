// backend/routes/logout.ts
export const onRequestGet: PagesFunction = async (context) => {
  const { request } = context;

  // Clear cookies or invalidate token here
  const headers = new Headers();
  headers.append(
    "Set-Cookie",
    "token=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; HttpOnly"
  );

  // Redirect to login or home
  headers.append("Location", "/");

  return new Response(null, {
    status: 302,
    headers,
  });
};
