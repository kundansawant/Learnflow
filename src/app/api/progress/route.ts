import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';

export async function POST(req: Request) {
    try {
        const supabase = await createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (!user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { lessonId, completed } = await req.json();

        if (!lessonId) {
            return NextResponse.json({ error: 'Lesson ID is required' }, { status: 400 });
        }

        const { error } = await supabase
            .from('progress')
            .upsert({
                user_id: user.id,
                lesson_id: lessonId,
                is_completed: completed ?? true,
                last_watched_at: new Date().toISOString(),
            }, {
                onConflict: 'user_id,lesson_id'
            });

        if (error) {
            console.error('Error updating progress:', error);
            return NextResponse.json({ error: 'Failed to update progress' }, { status: 500 });
        }

        return NextResponse.json({ success: true });

    } catch (error) {
        console.error('Progress update error:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
