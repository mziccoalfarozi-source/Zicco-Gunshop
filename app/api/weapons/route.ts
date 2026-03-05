import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

interface Weapon {
    id?: number;
    name: string;
    kategori: string;
    harga: number;
}

const sendSuccess = (message: string, data: any = null, status: number = 200) => {
    return NextResponse.json({ success: true, message, data }, { status });
};

const sendError = (message: string, error: any = null, status: number = 500) => {
    if (error) console.error(error);
    return NextResponse.json({ success: false, message }, { status });
};

export async function GET() {
    const { data, error } = await supabase
        .from('weapons')
        .select('*')
        .order('id', { ascending: false });

    if (error) return sendError("Gagal mengambil data senjata.", error, 503);
    if (!data || data.length === 0) return sendError("Data tidak ditemukan.", null, 404);

    return sendSuccess("Data berhasil diambil.", data);
}

export async function POST(request: Request) {
    try {
        const body: Weapon = await request.json();
        const { name, kategori, harga } = body;

        if (!name || !kategori || !harga) {
            return sendError("Data tidak lengkap.", null, 400);
        }

        const { data, error } = await supabase
            .from('weapons')
            .insert([{ name, kategori, harga }])
            .select();

        if (error) throw error;
        return sendSuccess("Senjata berhasil ditambahkan.", data, 201);

    } catch (error) {
        return sendError("Gagal menambahkan data.", error, 503);
    }
}

export async function PUT(request: Request) {
    try {
        const body: Weapon = await request.json();
        const { id, name, kategori, harga } = body;

        if (!id) return sendError("ID diperlukan untuk update.", null, 400);

        const { error } = await supabase
            .from('weapons')
            .update({ name, kategori, harga })
            .eq('id', id);

        if (error) throw error;
        return sendSuccess("Data senjata berhasil diperbarui.");

    } catch (error) {
        return sendError("Gagal memperbarui data.", error, 503);
    }
}

export async function DELETE(request: Request) {
    try {
        const body = await request.json();
        const { id } = body;

        if (!id) return sendError("ID diperlukan untuk menghapus data.", null, 400);

        const { error } = await supabase
            .from('weapons')
            .delete()
            .eq('id', id);

        if (error) throw error;
        return sendSuccess("Senjata berhasil dihapus.");

    } catch (error) {
        return sendError("Gagal menghapus senjata.", error, 503);
    }
}