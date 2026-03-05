'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Trash2, Edit2, Crosshair } from 'lucide-react';

interface Weapon {
  id: number;
  name: string; // Sudah disesuaikan dengan database
  kategori: string;
  harga: number;
}

export default function ZiccoGunShop() {
  const [weapons, setWeapons] = useState<Weapon[]>([]);
  const [formData, setFormData] = useState({ name: '', kategori: '', harga: '' });
  const [editId, setEditId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchWeapons = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('weapons')
      .select('*')
      .order('id', { ascending: false });

    if (!error && data) setWeapons(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchWeapons();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: formData.name,
      kategori: formData.kategori,
      harga: parseInt(formData.harga),
    };

    if (editId) {
      await supabase.from('weapons').update(payload).eq('id', editId);
      setEditId(null);
    } else {
      await supabase.from('weapons').insert([payload]);
    }

    setFormData({ name: '', kategori: '', harga: '' });
    fetchWeapons(); 
  };

  const handleDelete = async (id: number) => {
    if (confirm('Yakin ingin membakar senjata ini dari gudang?')) {
      await supabase.from('weapons').delete().eq('id', id);
      fetchWeapons();
    }
  };

  const handleEdit = (weapon: Weapon) => {
    setEditId(weapon.id);
    setFormData({ name: weapon.name, kategori: weapon.kategori, harga: weapon.harga.toString() });
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 p-8 font-sans">
      <div className="max-w-4xl mx-auto">
        
        <div className="flex items-center gap-3 mb-10 border-b border-neutral-800 pb-4">
          <Crosshair className="text-red-500 w-8 h-8" />
          <h1 className="text-3xl font-bold tracking-wider">ZICCO GUNSHOP <span className="text-red-500">///</span></h1>
        </div>

        <div className="bg-neutral-900 border border-neutral-800 p-6 rounded-lg mb-10 shadow-lg">
          <h2 className="text-xl font-semibold mb-4 text-neutral-300">
            {editId ? '🛠️ UPDATE SENJATA' : ' TAMBAH ARSENAL'}
          </h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <input
              type="text"
              placeholder="Nama (ex: Vandal)"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="bg-neutral-800 border border-neutral-700 p-3 rounded text-white focus:outline-none focus:border-red-500 transition"
              required
            />
            <input
              type="text"
              placeholder="Kategori (ex: Rifle)"
              value={formData.kategori}
              onChange={(e) => setFormData({ ...formData, kategori: e.target.value })}
              className="bg-neutral-800 border border-neutral-700 p-3 rounded text-white focus:outline-none focus:border-red-500 transition"
              required
            />
            <input
              type="number"
              placeholder="Harga (Creds)"
              value={formData.harga}
              onChange={(e) => setFormData({ ...formData, harga: e.target.value })}
              className="bg-neutral-800 border border-neutral-700 p-3 rounded text-white focus:outline-none focus:border-red-500 transition"
              required
            />
            <div className="flex gap-2">
              <button type="submit" className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-3 rounded transition text-sm">
                {editId ? 'UPDATE' : 'SIMPAN'}
              </button>
              {editId && (
                <button type="button" onClick={() => { setEditId(null); setFormData({ name: '', kategori: '', harga: '' }); }} className="w-full bg-neutral-700 hover:bg-neutral-600 text-white font-semibold py-3 rounded transition text-sm">
                  BATAL
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="bg-neutral-900 border border-neutral-800 rounded-lg overflow-hidden shadow-lg">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-neutral-950 border-b border-neutral-800 text-neutral-400 uppercase text-sm tracking-wider">
                <th className="p-4 font-medium">ID</th>
                <th className="p-4 font-medium">Senjata</th>
                <th className="p-4 font-medium">Kategori</th>
                <th className="p-4 font-medium">Harga</th>
                <th className="p-4 font-medium text-center">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} className="p-8 text-center text-neutral-500">Mengakses database Supabase...</td></tr>
              ) : weapons.length === 0 ? (
                <tr><td colSpan={5} className="p-8 text-center text-neutral-500">Gudang senjata kosong.</td></tr>
              ) : (
                weapons.map((weapon, index) => (
                  <tr key={weapon.id} className="border-b border-neutral-800 hover:bg-neutral-800/50 transition">
                    <td className="p-4 text-neutral-500">#{index + 1}</td>
                    <td className="p-4 font-semibold text-white">{weapon.name}</td>
                    <td className="p-4 text-neutral-300">
                      <span className="bg-neutral-800 px-3 py-1 rounded-full text-xs border border-neutral-700">{weapon.kategori}</span>
                    </td>
                    <td className="p-4 text-emerald-400 font-mono">¤ {weapon.harga}</td>
                    <td className="p-4 flex justify-center gap-3">
                      <button onClick={() => handleEdit(weapon)} className="p-2 text-neutral-400 hover:text-blue-400 hover:bg-blue-400/10 rounded transition">
                        <Edit2 size={18} />
                      </button>
                      <button onClick={() => handleDelete(weapon.id)} className="p-2 text-neutral-400 hover:text-red-500 hover:bg-red-500/10 rounded transition">
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
}