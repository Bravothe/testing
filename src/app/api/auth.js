const users = [
        {
  id: 'u_seller_001',
  name: 'seller',
  email: 'seller@example.com',
        password: 'seller',
  roles: ['seller'],
  kycStatus: 'Approved',
  channels_enabled_v1: { healthmart: true, edumart: false, faithmart: false },
  createdAt: '2025-01-10T10:00:00Z'
},
{
  id: 'u_provider_001',
  name: 'provider',
  email: 'provider@example.com',
        password: 'provider',
  roles: ['provider'],
  kycStatus: 'Approved',
  channels_enabled_v1: { healthmart: false, edumart: true, faithmart: false },
  createdAt: '2025-01-11T12:00:00Z'
},
{
  id: 'u_both_001',
  name: 'both',
  email: 'both@example.com',
  password: 'both',
  roles: ['seller', 'provider'],
  kycStatus: 'Approved',
  channels_enabled_v1: { healthmart: true, edumart: true, faithmart: false },
  createdAt: '2025-01-12T09:30:00Z'
}
]

export async function login({ email, password }) {
  const user = users.find(u => u.email === email && u.password === password);
  return user
    ? { ok: true, user }
    : { ok: false, message: 'Invalid credentials' };
}


export async function POST(req) {
  try {
        const { email,password } = await req.json();
        console.log('Auth attempt for:', email);
         const { ok, user, message } = await login({ email, password });
    if (!ok) return { success: false, message: message || 'Invalid credentials', status: 401 };

        if (!user) {
          return { success: false, message: 'Invalid credentials', status: 401 };
        }

    return { success: true, message: 'Session created' , status: 200 }
  } catch (error) {
    console.error('Error creating session:', error);
    return { success: false, message: 'Internal Server Error' ,  status: 500 };
  }
}