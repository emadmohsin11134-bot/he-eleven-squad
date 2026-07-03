-- Create profiles table
create table public.profiles (
  id uuid not null,
  user_id uuid not null references auth.users on delete cascade,
  full_name text,
  username text unique,
  display_name text,
  avatar_url text,
  gender text,
  date_of_birth date,
  country text,
  state text,
  city text,
  target_exam text,
  current_class text,
  target_year integer,
  school_coaching text,
  onboarding_completed boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  primary key (id)
);

-- Create study_preferences table
create table public.study_preferences (
  id uuid not null default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  daily_study_goal integer,
  wake_up_time time,
  sleep_time time,
  preferred_study_session text,
  subjects text[],
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  primary key (id),
  unique(user_id)
);

-- Create theme_preferences table
create table public.theme_preferences (
  id uuid not null default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  theme text default 'system',
  accent_color text default 'blue',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  primary key (id),
  unique(user_id)
);

-- Create notification_settings table
create table public.notification_settings (
  id uuid not null default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  email_notifications boolean default true,
  push_notifications boolean default true,
  daily_reminder boolean default true,
  study_reminder boolean default true,
  revision_reminder boolean default true,
  weekly_report boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  primary key (id),
  unique(user_id)
);

-- Enable RLS on all tables
alter table public.profiles enable row level security;
alter table public.study_preferences enable row level security;
alter table public.theme_preferences enable row level security;
alter table public.notification_settings enable row level security;

-- Create RLS policies for profiles
create policy "Profiles are viewable by user only."
  on profiles for select
  using ( auth.uid() = user_id );

create policy "Users can insert their own profile."
  on profiles for insert
  with check ( auth.uid() = user_id );

create policy "Users can update their own profile."
  on profiles for update
  using ( auth.uid() = user_id );

create policy "Users can delete their own profile."
  on profiles for delete
  using ( auth.uid() = user_id );

-- Create RLS policies for study_preferences
create policy "Study preferences are viewable by user only."
  on study_preferences for select
  using ( auth.uid() = user_id );

create policy "Users can insert their own study preferences."
  on study_preferences for insert
  with check ( auth.uid() = user_id );

create policy "Users can update their own study preferences."
  on study_preferences for update
  using ( auth.uid() = user_id );

create policy "Users can delete their own study preferences."
  on study_preferences for delete
  using ( auth.uid() = user_id );

-- Create RLS policies for theme_preferences
create policy "Theme preferences are viewable by user only."
  on theme_preferences for select
  using ( auth.uid() = user_id );

create policy "Users can insert their own theme preferences."
  on theme_preferences for insert
  with check ( auth.uid() = user_id );

create policy "Users can update their own theme preferences."
  on theme_preferences for update
  using ( auth.uid() = user_id );

create policy "Users can delete their own theme preferences."
  on theme_preferences for delete
  using ( auth.uid() = user_id );

-- Create RLS policies for notification_settings
create policy "Notification settings are viewable by user only."
  on notification_settings for select
  using ( auth.uid() = user_id );

create policy "Users can insert their own notification settings."
  on notification_settings for insert
  with check ( auth.uid() = user_id );

create policy "Users can update their own notification settings."
  on notification_settings for update
  using ( auth.uid() = user_id );

create policy "Users can delete their own notification settings."
  on notification_settings for delete
  using ( auth.uid() = user_id );

-- Create a trigger to automatically create a profile when a user signs up
create function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, user_id, full_name, username)
  values (
    new.id,
    new.id,
    new.raw_user_meta_data->>'full_name',
    new.raw_user_meta_data->>'username'
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Function to automatically update updated_at columns
create function public.handle_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql security definer;

-- Create triggers for updated_at on all tables
create trigger handle_profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

create trigger handle_study_preferences_updated_at
  before update on public.study_preferences
  for each row execute function public.handle_updated_at();

create trigger handle_theme_preferences_updated_at
  before update on public.theme_preferences
  for each row execute function public.handle_updated_at();

create trigger handle_notification_settings_updated_at
  before update on public.notification_settings
  for each row execute function public.handle_updated_at();

-- Set up storage for avatars (if needed)
insert into storage.buckets (id, name)
values ('avatars', 'avatars')
on conflict (id) do nothing;

create policy "Avatar images are publicly accessible."
  on storage.objects for select
  using ( bucket_id = 'avatars' );

create policy "Users can upload their own avatar."
  on storage.objects for insert
  with check ( bucket_id = 'avatars' and auth.uid() = owner );

create policy "Users can update their own avatar."
  on storage.objects for update
  using ( auth.uid() = owner )
  with check ( bucket_id = 'avatars' );

create policy "Users can delete their own avatar."
  on storage.objects for delete
  using ( auth.uid() = owner );
