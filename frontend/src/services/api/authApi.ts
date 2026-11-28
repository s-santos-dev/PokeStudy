import { UserProfile } from '@/types/domain';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || (
  import.meta.env.PROD ? window.location.origin : 'http://localhost:8000'
);

export interface AuthSessionResponse {
  access_token: string;
  token_type: 'bearer';
  user: UserProfile;
}

interface ApiAuthSession {
  access_token: string;
  token_type: 'bearer';
  user: ApiUser;
}

interface ApiUser {
  id: string;
  name: string;
  email: string;
  course: string;
  institution: string;
  created_at: string;
}

function toUserProfile(user: ApiUser): UserProfile {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    course: user.course,
    institution: user.institution,
    createdAt: user.created_at,
  };
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}/api/v1${path}`, {
      ...init,
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...init?.headers,
      },
    });
  } catch {
    throw new Error('Não foi possível acessar o servidor. Verifique se a API está ativa.');
  }

  if (response.status === 204) return undefined as T;
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    const detail = body?.detail || body?.error?.message;
    throw new Error(typeof detail === 'string' ? detail : 'Não foi possível concluir a solicitação.');
  }
  return body as T;
}

export const authApi = {
  register: async (data: {
    name: string;
    email: string;
    password: string;
    course: string;
    institution?: string;
  }) => {
    const session = await request<ApiAuthSession>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    return { ...session, user: toUserProfile(session.user) };
  },

  login: async (email: string, password: string) => {
    const session = await request<ApiAuthSession>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    return { ...session, user: toUserProfile(session.user) };
  },

  me: async (accessToken: string) => toUserProfile(await request<ApiUser>('/auth/me', {
    headers: { Authorization: `Bearer ${accessToken}` },
  })),

  refresh: async () => {
    const session = await request<ApiAuthSession>('/auth/refresh', {
      method: 'POST',
    });
    return { ...session, user: toUserProfile(session.user) };
  },

  logout: () => request<void>('/auth/logout', {
    method: 'POST',
  }),

  updateProfile: (accessToken: string, data: Partial<Pick<UserProfile, 'name' | 'course' | 'institution'>>) =>
    request<ApiUser>('/auth/me', {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${accessToken}` },
      body: JSON.stringify(data),
    }).then(toUserProfile),

  changePassword: (accessToken: string, currentPassword: string, newPassword: string) =>
    request<void>('/auth/password', {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}` },
      body: JSON.stringify({ current_password: currentPassword, new_password: newPassword }),
    }),
};
