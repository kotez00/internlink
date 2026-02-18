'use server';

import { cookies } from 'next/headers';
import { users } from './data';
import { User } from './types';
import { redirect } from 'next/navigation';

const SESSION_COOKIE_NAME = 'internlink-session';

export async function signIn(email: string): Promise<{ user: User } | { error: string }> {
  const user = users.find((u) => u.email === email);
  if (!user) {
    return { error: 'Invalid credentials' };
  }

  cookies().set(SESSION_COOKIE_NAME, user.id, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 24, // 1 day
    path: '/',
  });

  return { user };
}

export async function signUp(email: string, name: string, role: 'student' | 'company'): Promise<{ user: User } | { error: string }> {
  const existingUser = users.find((u) => u.email === email);
  if (existingUser) {
    return { error: 'User with this email already exists' };
  }
  
  const newUser: User = {
    id: `user-${users.length + 1}`,
    email,
    name,
    role,
  };
  // In a real app, you'd save this to a database
  users.push(newUser);

  cookies().set(SESSION_COOKIE_NAME, newUser.id, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 24, // 1 day
    path: '/',
  });
  
  return { user: newUser };
}


export async function signOut() {
  cookies().delete(SESSION_COOKIE_NAME);
  redirect('/login');
}

export async function getSession() {
  const userId = cookies().get(SESSION_COOKIE_NAME)?.value;

  if (!userId) {
    return null;
  }

  const user = users.find((u) => u.id === userId);

  if (!user) {
    return null;
  }

  return { user };
}
