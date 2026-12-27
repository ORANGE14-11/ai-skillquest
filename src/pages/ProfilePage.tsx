import { useRef, useState } from 'react';
import { Navigate } from 'react-router';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Camera, Save, UserRound } from 'lucide-react';

/** downscale any image to a small JPEG data-url so localStorage stays light */
function fileToAvatar(file: File, size = 160): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const scale = Math.min(1, size / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        URL.revokeObjectURL(url);
        reject(new Error('Canvas unavailable'));
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', 0.82));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not read that image'));
    };
    img.src = url;
  });
}

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const fileRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(user?.name ?? '');
  const [goal, setGoal] = useState(user?.goal ?? '');
  const [bio, setBio] = useState(user?.bio ?? '');
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!user) return <Navigate to="/login" replace />;

  const onAvatar = async (file: File) => {
    setError(null);
    try {
      const dataUrl = await fileToAvatar(file);
      updateProfile({ avatar: dataUrl });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Avatar upload failed');
    }
  };

  const save = () => {
    updateProfile({ name: name.trim() || user.name, goal, bio });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="font-display flex items-center gap-2 text-2xl font-bold tracking-widest">
        <UserRound className="h-6 w-6 text-primary" />
        <span className="neon-text">MY PROFILE</span>
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {user.role === 'TEACHER' ? 'Teacher' : 'Student'} account · member since{' '}
        {new Date(user.createdAt).toLocaleDateString()}
      </p>

      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Profile information</CardTitle>
          <CardDescription>Your name, goal and bio are shown where relevant across the platform.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* avatar */}
          <div className="flex items-center gap-5">
            <div className="relative">
              <Avatar className="h-24 w-24 border-2 border-primary/50 shadow-neon-sm">
                <AvatarImage src={user.avatar} alt={user.name} />
                <AvatarFallback className="bg-primary/20 font-display text-2xl font-bold neon-text">
                  {user.name.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <button
                onClick={() => fileRef.current?.click()}
                className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full bg-primary text-white shadow-neon transition-transform hover:scale-110"
                title="Change photo"
              >
                <Camera className="h-4 w-4" />
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void onAvatar(f);
                  e.target.value = '';
                }}
              />
            </div>
            <div>
              <p className="font-medium">{user.name}</p>
              <p className="text-sm text-muted-foreground">{user.email}</p>
              <Badge variant="secondary" className="mt-2">
                {user.role === 'TEACHER' ? '👩‍🏫 Teacher' : user.role === 'ADMIN' ? 'Admin' : '🎓 Student'}
              </Badge>
            </div>
          </div>
          {error && <p className="text-sm text-destructive">{error}</p>}

          <div className="space-y-1.5">
            <Label htmlFor="pname">Display name</Label>
            <Input id="pname" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="pgoal">
              {user.role === 'TEACHER' ? 'Teaching focus' : 'Learning / career goal'}
            </Label>
            <Input
              id="pgoal"
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder={user.role === 'TEACHER' ? 'e.g. Operating systems & algorithms' : 'e.g. Use AI effectively in my marketing job'}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="pbio">Bio</Label>
            <Textarea
              id="pbio"
              rows={4}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="A short introduction — your background, interests, what you're working on…"
            />
          </div>

          <div className="flex items-center gap-3">
            <Button onClick={save}>
              <Save className="mr-2 h-4 w-4" /> Save profile
            </Button>
            {saved && <span className="text-sm text-green-400">Saved ✓</span>}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
