
const API_URL = 'http://192.168.8.27:5000';

export type MenuItem = {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
};

export async function getMenu(): Promise<MenuItem[]> {
  const response = await fetch(`${API_URL}/api/menu`);

  if (!response.ok) {
    throw new Error('Could not load the food menu.');
  }

  return response.json();
}
