


SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;





COMMENT ON SCHEMA public IS 'standard public schema';



CREATE TYPE public.enum__pages_v_version_status AS ENUM (
    'draft',
    'published'
);



CREATE TYPE public.enum__posts_v_version_status AS ENUM (
    'draft',
    'published'
);



CREATE TYPE public.enum_advertise_page_options_items_icon AS ENUM (
    'page',
    'banner',
    'mail',
    'article',
    'mic'
);



CREATE TYPE public.enum_audit_logs_action AS ENUM (
    'login',
    'login-failed',
    'logout',
    'create',
    'update',
    'publish',
    'unpublish',
    'delete'
);



CREATE TYPE public.enum_newsletter_subscribers_status AS ENUM (
    'pending',
    'subscribed',
    'unsubscribed',
    'cleaned'
);



CREATE TYPE public.enum_pages_status AS ENUM (
    'draft',
    'published'
);



CREATE TYPE public.enum_payload_jobs_log_state AS ENUM (
    'failed',
    'succeeded'
);



CREATE TYPE public.enum_payload_jobs_log_task_slug AS ENUM (
    'inline',
    'schedulePublish'
);



CREATE TYPE public.enum_payload_jobs_task_slug AS ENUM (
    'inline',
    'schedulePublish'
);



CREATE TYPE public.enum_posts_status AS ENUM (
    'draft',
    'published'
);



CREATE TYPE public.enum_redirects_to_type AS ENUM (
    'reference',
    'custom'
);



CREATE TYPE public.enum_redirects_type AS ENUM (
    '301',
    '302'
);



CREATE TYPE public.enum_submissions_status AS ENUM (
    'new',
    'handled',
    'spam'
);



CREATE TYPE public.enum_submissions_type AS ENUM (
    'newsletter',
    'contact',
    'advertise'
);



CREATE TYPE public.enum_users_roles AS ENUM (
    'admin',
    'editor',
    'publisher',
    'author',
    'automation'
);



CREATE FUNCTION public.isme_post_tsv(title text, excerpt text, legacy_html text, content jsonb) RETURNS tsvector
    LANGUAGE sql IMMUTABLE PARALLEL SAFE
    AS $_$
     SELECT setweight(to_tsvector('english'::regconfig, coalesce(title, '')), 'A')
       || setweight(to_tsvector('english'::regconfig, coalesce(excerpt, '')), 'B')
       || setweight(to_tsvector('english'::regconfig, regexp_replace(coalesce(legacy_html, ''), '<[^>]+>|&[a-z#0-9]+;', ' ', 'gi')), 'D')
       || setweight(jsonb_to_tsvector('english'::regconfig, jsonb_path_query_array(coalesce(content, '{}'::jsonb), 'strict $.**.text'), '["string"]'), 'D')
   $_$;


SET default_tablespace = '';

SET default_table_access_method = heap;


CREATE TABLE public._pages_v (
    id integer NOT NULL,
    parent_id integer,
    version_title character varying,
    version_featured_image_id integer,
    version_intro character varying,
    version_content jsonb,
    version_use_legacy_html boolean DEFAULT false,
    version_legacy_html character varying,
    version_generate_slug boolean DEFAULT true,
    version_slug character varying,
    version_province_guide boolean DEFAULT false,
    version_wp_id numeric,
    version_meta_title character varying,
    version_meta_description character varying,
    version_meta_image_id integer,
    version_meta_canonical_url character varying,
    version_meta_no_index boolean,
    version_updated_at timestamp(3) with time zone,
    version_created_at timestamp(3) with time zone,
    version__status public.enum__pages_v_version_status DEFAULT 'draft'::public.enum__pages_v_version_status,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    latest boolean,
    autosave boolean
);



CREATE SEQUENCE public._pages_v_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;



ALTER SEQUENCE public._pages_v_id_seq OWNED BY public._pages_v.id;



CREATE TABLE public._posts_v (
    id integer NOT NULL,
    parent_id integer,
    version_title character varying,
    version_summary jsonb,
    version_excerpt character varying,
    version_content jsonb,
    version_use_legacy_html boolean DEFAULT false,
    version_legacy_html character varying,
    version_source_url character varying,
    version_extras_quick_read_reviewed boolean DEFAULT false,
    version_extras_quick_read_generated_at timestamp(3) with time zone,
    version_extras_pull_quote character varying,
    version_audio_id integer,
    version_hide_listen boolean DEFAULT false,
    version_meta_title character varying,
    version_meta_description character varying,
    version_meta_image_id integer,
    version_meta_canonical_url character varying,
    version_meta_no_index boolean,
    version_featured_image_id integer,
    version_primary_category_id integer,
    version_is_featured boolean,
    version_is_editors_pick boolean,
    version_is_sponsored boolean,
    version_generate_slug boolean DEFAULT true,
    version_slug character varying,
    version_published_at timestamp(3) with time zone,
    version_content_updated_at timestamp(3) with time zone,
    version_reading_time numeric,
    version_created_by_id integer,
    version_wp_id numeric,
    version_updated_at timestamp(3) with time zone,
    version_created_at timestamp(3) with time zone,
    version__status public.enum__posts_v_version_status DEFAULT 'draft'::public.enum__posts_v_version_status,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    latest boolean,
    autosave boolean
);



CREATE SEQUENCE public._posts_v_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;



ALTER SEQUENCE public._posts_v_id_seq OWNED BY public._posts_v.id;



CREATE TABLE public._posts_v_rels (
    id integer NOT NULL,
    "order" integer,
    parent_id integer NOT NULL,
    path character varying NOT NULL,
    posts_id integer,
    categories_id integer,
    authors_id integer,
    tags_id integer
);



CREATE SEQUENCE public._posts_v_rels_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;



ALTER SEQUENCE public._posts_v_rels_id_seq OWNED BY public._posts_v_rels.id;



CREATE TABLE public._posts_v_version_extras_key_figures (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id integer NOT NULL,
    value character varying,
    label character varying,
    _uuid character varying
);



CREATE SEQUENCE public._posts_v_version_extras_key_figures_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;



ALTER SEQUENCE public._posts_v_version_extras_key_figures_id_seq OWNED BY public._posts_v_version_extras_key_figures.id;



CREATE TABLE public._posts_v_version_extras_quick_read_points (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id integer NOT NULL,
    text character varying,
    _uuid character varying
);



CREATE SEQUENCE public._posts_v_version_extras_quick_read_points_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;



ALTER SEQUENCE public._posts_v_version_extras_quick_read_points_id_seq OWNED BY public._posts_v_version_extras_quick_read_points.id;



CREATE TABLE public._posts_v_version_extras_sections (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id integer NOT NULL,
    heading character varying,
    before character varying,
    _uuid character varying
);



CREATE SEQUENCE public._posts_v_version_extras_sections_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;



ALTER SEQUENCE public._posts_v_version_extras_sections_id_seq OWNED BY public._posts_v_version_extras_sections.id;



CREATE TABLE public._posts_v_version_extras_toc_labels (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id integer NOT NULL,
    heading character varying,
    label character varying,
    _uuid character varying
);



CREATE SEQUENCE public._posts_v_version_extras_toc_labels_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;



ALTER SEQUENCE public._posts_v_version_extras_toc_labels_id_seq OWNED BY public._posts_v_version_extras_toc_labels.id;



CREATE TABLE public.about_page (
    id integer NOT NULL,
    description character varying,
    hero_kicker character varying,
    hero_title character varying,
    hero_text character varying,
    hero_image_id integer,
    mission_kicker character varying,
    mission_title character varying,
    mission_text character varying,
    mission_box_title character varying,
    mission_box_text character varying,
    team_title character varying,
    goal_kicker character varying,
    goal_title character varying,
    goal_text character varying,
    goal_quote character varying,
    why_title character varying,
    cta_title character varying,
    cta_text character varying,
    updated_at timestamp(3) with time zone,
    created_at timestamp(3) with time zone
);



CREATE SEQUENCE public.about_page_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;



ALTER SEQUENCE public.about_page_id_seq OWNED BY public.about_page.id;



CREATE TABLE public.about_page_mission_stats (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id character varying NOT NULL,
    value character varying,
    label character varying
);



CREATE TABLE public.about_page_team_people (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id character varying NOT NULL,
    name character varying NOT NULL,
    role character varying,
    photo_id integer
);



CREATE TABLE public.about_page_why_items (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id character varying NOT NULL,
    title character varying NOT NULL,
    text character varying
);



CREATE TABLE public.advertise_page (
    id integer NOT NULL,
    description character varying,
    hero_kicker character varying,
    hero_title character varying,
    hero_text character varying,
    options_title character varying,
    options_combine_title character varying,
    options_combine_text character varying,
    options_combine_button character varying,
    roles_title character varying,
    why_kicker character varying,
    why_title character varying,
    how_kicker character varying,
    how_title character varying,
    cta_title character varying,
    cta_text character varying,
    updated_at timestamp(3) with time zone,
    created_at timestamp(3) with time zone
);



CREATE TABLE public.advertise_page_how_items (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id character varying NOT NULL,
    title character varying NOT NULL,
    text character varying
);



CREATE SEQUENCE public.advertise_page_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;



ALTER SEQUENCE public.advertise_page_id_seq OWNED BY public.advertise_page.id;



CREATE TABLE public.advertise_page_options_items (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id character varying NOT NULL,
    title character varying NOT NULL,
    text character varying,
    best_for character varying,
    icon public.enum_advertise_page_options_items_icon DEFAULT 'page'::public.enum_advertise_page_options_items_icon
);



CREATE TABLE public.advertise_page_roles_items (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id character varying NOT NULL,
    title character varying NOT NULL,
    text character varying
);



CREATE TABLE public.advertise_page_why_items (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id character varying NOT NULL,
    title character varying NOT NULL,
    text character varying
);



CREATE TABLE public.audit_logs (
    id integer NOT NULL,
    action public.enum_audit_logs_action NOT NULL,
    summary character varying,
    collection character varying,
    doc_id character varying,
    user_id integer,
    user_email character varying,
    ip character varying,
    user_agent character varying,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL
);



CREATE SEQUENCE public.audit_logs_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;



ALTER SEQUENCE public.audit_logs_id_seq OWNED BY public.audit_logs.id;



CREATE TABLE public.authors (
    id integer NOT NULL,
    name character varying NOT NULL,
    generate_slug boolean DEFAULT true,
    slug character varying NOT NULL,
    job_title character varying,
    avatar_id integer,
    bio character varying,
    links_website character varying,
    links_linkedin character varying,
    links_x character varying,
    links_instagram character varying,
    wp_id numeric,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL
);



CREATE SEQUENCE public.authors_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;



ALTER SEQUENCE public.authors_id_seq OWNED BY public.authors.id;



CREATE TABLE public.categories (
    id integer NOT NULL,
    title character varying NOT NULL,
    generate_slug boolean DEFAULT true,
    slug character varying NOT NULL,
    description character varying,
    parent_id integer,
    show_in_menu boolean DEFAULT false,
    path character varying,
    wp_id numeric,
    meta_title character varying,
    meta_description character varying,
    meta_image_id integer,
    meta_canonical_url character varying,
    meta_no_index boolean,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL
);



CREATE SEQUENCE public.categories_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;



ALTER SEQUENCE public.categories_id_seq OWNED BY public.categories.id;



CREATE TABLE public.contributors (
    id integer NOT NULL,
    name character varying NOT NULL,
    image_id integer NOT NULL,
    linkedin character varying,
    x character varying,
    "order" numeric DEFAULT 0,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL
);



CREATE SEQUENCE public.contributors_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;



ALTER SEQUENCE public.contributors_id_seq OWNED BY public.contributors.id;



CREATE TABLE public.homepage (
    id integer NOT NULL,
    latest_title character varying DEFAULT 'Latest stories'::character varying,
    popular_title character varying DEFAULT 'Most read'::character varying,
    woman_of_month_title character varying DEFAULT 'Business Woman of the Month'::character varying,
    col_a_title character varying DEFAULT 'Indigenous businesses'::character varying,
    col_b_title character varying DEFAULT 'Tech and innovation'::character varying,
    col_c_title character varying DEFAULT 'Small business'::character varying,
    interviews_title character varying DEFAULT 'Exclusive interviews'::character varying,
    women_title character varying DEFAULT 'Women entrepreneurship'::character varying,
    culture_title character varying DEFAULT 'Culture, tourism and community'::character varying,
    editors_title character varying DEFAULT 'Editor''s picks'::character varying,
    more_title character varying DEFAULT 'More from the magazine'::character varying,
    magazine_title character varying,
    magazine_text character varying,
    magazine_url character varying,
    magazine_cover_id integer,
    leaderboard_image_id integer,
    leaderboard_alt character varying,
    leaderboard_link character varying,
    sidebar_image_id integer,
    sidebar_alt character varying,
    sidebar_link character varying,
    header_ad_image_id integer,
    header_ad_alt character varying,
    header_ad_title character varying DEFAULT 'Put your brand in front of Indigenous business owners'::character varying,
    header_ad_button character varying DEFAULT 'Advertise with us'::character varying,
    header_ad_link character varying DEFAULT '/advertise-with-us/'::character varying,
    advertise_title character varying,
    advertise_text character varying,
    newsletter_box_title character varying,
    newsletter_box_text character varying,
    newsletter_band_title character varying,
    newsletter_band_text character varying,
    updated_at timestamp(3) with time zone,
    created_at timestamp(3) with time zone
);



CREATE TABLE public.homepage_advertise_items (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id character varying NOT NULL,
    title character varying NOT NULL,
    text character varying
);



CREATE SEQUENCE public.homepage_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;



ALTER SEQUENCE public.homepage_id_seq OWNED BY public.homepage.id;



CREATE TABLE public.homepage_rels (
    id integer NOT NULL,
    "order" integer,
    parent_id integer NOT NULL,
    path character varying NOT NULL,
    posts_id integer,
    categories_id integer
);



CREATE SEQUENCE public.homepage_rels_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;



ALTER SEQUENCE public.homepage_rels_id_seq OWNED BY public.homepage_rels.id;



CREATE TABLE public.homepage_topics (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id character varying NOT NULL,
    category_id integer NOT NULL
);



CREATE TABLE public.media (
    id integer NOT NULL,
    alt character varying,
    caption character varying,
    credit character varying,
    created_by_id integer,
    wp_id numeric,
    wp_url character varying,
    prefix character varying DEFAULT ''::character varying,
    _objectkey character varying,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    url character varying,
    thumbnail_u_r_l character varying,
    filename character varying,
    mime_type character varying,
    filesize numeric,
    width numeric,
    height numeric,
    focal_x numeric,
    focal_y numeric,
    sizes_thumbnail_url character varying,
    sizes_thumbnail_width numeric,
    sizes_thumbnail_height numeric,
    sizes_thumbnail_mime_type character varying,
    sizes_thumbnail_filesize numeric,
    sizes_thumbnail_filename character varying,
    sizes_card_url character varying,
    sizes_card_width numeric,
    sizes_card_height numeric,
    sizes_card_mime_type character varying,
    sizes_card_filesize numeric,
    sizes_card_filename character varying,
    sizes_large_url character varying,
    sizes_large_width numeric,
    sizes_large_height numeric,
    sizes_large_mime_type character varying,
    sizes_large_filesize numeric,
    sizes_large_filename character varying,
    sizes_xlarge_url character varying,
    sizes_xlarge_width numeric,
    sizes_xlarge_height numeric,
    sizes_xlarge_mime_type character varying,
    sizes_xlarge_filesize numeric,
    sizes_xlarge_filename character varying,
    sizes_og_url character varying,
    sizes_og_width numeric,
    sizes_og_height numeric,
    sizes_og_mime_type character varying,
    sizes_og_filesize numeric,
    sizes_og_filename character varying
);



CREATE SEQUENCE public.media_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;



ALTER SEQUENCE public.media_id_seq OWNED BY public.media.id;



CREATE TABLE public.navigation (
    id integer NOT NULL,
    updated_at timestamp(3) with time zone,
    created_at timestamp(3) with time zone
);



CREATE TABLE public.navigation_family (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id character varying NOT NULL,
    label character varying NOT NULL,
    href character varying NOT NULL
);



CREATE SEQUENCE public.navigation_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;



ALTER SEQUENCE public.navigation_id_seq OWNED BY public.navigation.id;



CREATE TABLE public.navigation_items (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id character varying NOT NULL,
    label character varying NOT NULL,
    href character varying NOT NULL
);



CREATE TABLE public.newsletter_subscribers (
    id integer NOT NULL,
    email character varying NOT NULL,
    first_name character varying,
    last_name character varying,
    stage character varying,
    status public.enum_newsletter_subscribers_status DEFAULT 'pending'::public.enum_newsletter_subscribers_status NOT NULL,
    source character varying,
    consent_text character varying,
    consent_at timestamp(3) with time zone,
    mailchimp character varying,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL
);



CREATE SEQUENCE public.newsletter_subscribers_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;



ALTER SEQUENCE public.newsletter_subscribers_id_seq OWNED BY public.newsletter_subscribers.id;



CREATE TABLE public.page_texts (
    id integer NOT NULL,
    podcast_title character varying,
    podcast_intro character varying,
    podcast_description character varying,
    contact_title character varying,
    contact_intro character varying,
    contact_description character varying,
    contributors_title character varying,
    contributors_intro character varying,
    contributors_description character varying,
    partners_title character varying,
    partners_intro character varying,
    partners_description character varying,
    partners_box_title character varying,
    partners_box_text character varying,
    partners_box_button character varying,
    provinces_title character varying,
    provinces_intro character varying,
    provinces_description character varying,
    topics_title character varying,
    topics_intro character varying,
    topics_description character varying,
    subscribe_title character varying,
    subscribe_intro character varying,
    subscribe_description character varying,
    updated_at timestamp(3) with time zone,
    created_at timestamp(3) with time zone
);



CREATE SEQUENCE public.page_texts_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;



ALTER SEQUENCE public.page_texts_id_seq OWNED BY public.page_texts.id;



CREATE TABLE public.pages (
    id integer NOT NULL,
    title character varying,
    featured_image_id integer,
    intro character varying,
    content jsonb,
    use_legacy_html boolean DEFAULT false,
    legacy_html character varying,
    generate_slug boolean DEFAULT true,
    slug character varying,
    province_guide boolean DEFAULT false,
    wp_id numeric,
    meta_title character varying,
    meta_description character varying,
    meta_image_id integer,
    meta_canonical_url character varying,
    meta_no_index boolean,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    _status public.enum_pages_status DEFAULT 'draft'::public.enum_pages_status
);



CREATE SEQUENCE public.pages_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;



ALTER SEQUENCE public.pages_id_seq OWNED BY public.pages.id;



CREATE TABLE public.partners (
    id integer NOT NULL,
    name character varying NOT NULL,
    kicker character varying,
    text character varying,
    logo_id integer,
    logo_url character varying,
    url character varying,
    "order" numeric DEFAULT 0,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL
);



CREATE SEQUENCE public.partners_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;



ALTER SEQUENCE public.partners_id_seq OWNED BY public.partners.id;



CREATE TABLE public.payload_jobs (
    id integer NOT NULL,
    input jsonb,
    completed_at timestamp(3) with time zone,
    total_tried numeric DEFAULT 0,
    has_error boolean DEFAULT false,
    error jsonb,
    task_slug public.enum_payload_jobs_task_slug,
    queue character varying DEFAULT 'default'::character varying,
    wait_until timestamp(3) with time zone,
    processing boolean DEFAULT false,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL
);



CREATE SEQUENCE public.payload_jobs_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;



ALTER SEQUENCE public.payload_jobs_id_seq OWNED BY public.payload_jobs.id;



CREATE TABLE public.payload_jobs_log (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id character varying NOT NULL,
    executed_at timestamp(3) with time zone NOT NULL,
    completed_at timestamp(3) with time zone NOT NULL,
    task_slug public.enum_payload_jobs_log_task_slug NOT NULL,
    task_i_d character varying NOT NULL,
    input jsonb,
    output jsonb,
    state public.enum_payload_jobs_log_state NOT NULL,
    error jsonb
);



CREATE TABLE public.payload_kv (
    id integer NOT NULL,
    key character varying NOT NULL,
    data jsonb NOT NULL
);



CREATE SEQUENCE public.payload_kv_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;



ALTER SEQUENCE public.payload_kv_id_seq OWNED BY public.payload_kv.id;



CREATE TABLE public.payload_locked_documents (
    id integer NOT NULL,
    global_slug character varying,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL
);



CREATE SEQUENCE public.payload_locked_documents_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;



ALTER SEQUENCE public.payload_locked_documents_id_seq OWNED BY public.payload_locked_documents.id;



CREATE TABLE public.payload_locked_documents_rels (
    id integer NOT NULL,
    "order" integer,
    parent_id integer NOT NULL,
    path character varying NOT NULL,
    posts_id integer,
    media_id integer,
    podcast_episodes_id integer,
    pages_id integer,
    contributors_id integer,
    partners_id integer,
    submissions_id integer,
    newsletter_subscribers_id integer,
    categories_id integer,
    tags_id integer,
    authors_id integer,
    users_id integer,
    audit_logs_id integer,
    redirects_id integer
);



CREATE SEQUENCE public.payload_locked_documents_rels_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;



ALTER SEQUENCE public.payload_locked_documents_rels_id_seq OWNED BY public.payload_locked_documents_rels.id;



CREATE TABLE public.payload_migrations (
    id integer NOT NULL,
    name character varying,
    batch numeric,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL
);



CREATE SEQUENCE public.payload_migrations_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;



ALTER SEQUENCE public.payload_migrations_id_seq OWNED BY public.payload_migrations.id;



CREATE TABLE public.payload_preferences (
    id integer NOT NULL,
    key character varying,
    value jsonb,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL
);



CREATE SEQUENCE public.payload_preferences_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;



ALTER SEQUENCE public.payload_preferences_id_seq OWNED BY public.payload_preferences.id;



CREATE TABLE public.payload_preferences_rels (
    id integer NOT NULL,
    "order" integer,
    parent_id integer NOT NULL,
    path character varying NOT NULL,
    users_id integer
);



CREATE SEQUENCE public.payload_preferences_rels_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;



ALTER SEQUENCE public.payload_preferences_rels_id_seq OWNED BY public.payload_preferences_rels.id;



CREATE TABLE public.podcast_episodes (
    id integer NOT NULL,
    title character varying NOT NULL,
    image_id integer,
    summary character varying,
    url character varying NOT NULL,
    number numeric,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL
);



CREATE SEQUENCE public.podcast_episodes_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;



ALTER SEQUENCE public.podcast_episodes_id_seq OWNED BY public.podcast_episodes.id;



CREATE TABLE public.posts (
    id integer NOT NULL,
    title character varying,
    summary jsonb,
    excerpt character varying,
    content jsonb,
    use_legacy_html boolean DEFAULT false,
    legacy_html character varying,
    source_url character varying,
    extras_quick_read_reviewed boolean DEFAULT false,
    extras_quick_read_generated_at timestamp(3) with time zone,
    extras_pull_quote character varying,
    audio_id integer,
    hide_listen boolean DEFAULT false,
    meta_title character varying,
    meta_description character varying,
    meta_image_id integer,
    meta_canonical_url character varying,
    meta_no_index boolean,
    featured_image_id integer,
    primary_category_id integer,
    is_featured boolean,
    is_editors_pick boolean,
    is_sponsored boolean,
    generate_slug boolean DEFAULT true,
    slug character varying,
    published_at timestamp(3) with time zone,
    content_updated_at timestamp(3) with time zone,
    reading_time numeric,
    created_by_id integer,
    wp_id numeric,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    _status public.enum_posts_status DEFAULT 'draft'::public.enum_posts_status
);



CREATE TABLE public.posts_extras_key_figures (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id character varying NOT NULL,
    value character varying,
    label character varying
);



CREATE TABLE public.posts_extras_quick_read_points (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id character varying NOT NULL,
    text character varying
);



CREATE TABLE public.posts_extras_sections (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id character varying NOT NULL,
    heading character varying,
    before character varying
);



CREATE TABLE public.posts_extras_toc_labels (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id character varying NOT NULL,
    heading character varying,
    label character varying
);



CREATE SEQUENCE public.posts_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;



ALTER SEQUENCE public.posts_id_seq OWNED BY public.posts.id;



CREATE TABLE public.posts_rels (
    id integer NOT NULL,
    "order" integer,
    parent_id integer NOT NULL,
    path character varying NOT NULL,
    posts_id integer,
    categories_id integer,
    authors_id integer,
    tags_id integer
);



CREATE SEQUENCE public.posts_rels_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;



ALTER SEQUENCE public.posts_rels_id_seq OWNED BY public.posts_rels.id;



CREATE TABLE public.redirects (
    id integer NOT NULL,
    "from" character varying NOT NULL,
    to_type public.enum_redirects_to_type DEFAULT 'reference'::public.enum_redirects_to_type,
    to_url character varying,
    type public.enum_redirects_type NOT NULL,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL
);



CREATE SEQUENCE public.redirects_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;



ALTER SEQUENCE public.redirects_id_seq OWNED BY public.redirects.id;



CREATE TABLE public.redirects_rels (
    id integer NOT NULL,
    "order" integer,
    parent_id integer NOT NULL,
    path character varying NOT NULL,
    posts_id integer,
    pages_id integer
);



CREATE SEQUENCE public.redirects_rels_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;



ALTER SEQUENCE public.redirects_rels_id_seq OWNED BY public.redirects_rels.id;



CREATE TABLE public.site_settings (
    id integer NOT NULL,
    name character varying DEFAULT 'Indigenous-SME'::character varying,
    title character varying DEFAULT 'Indigenous-SME Business Magazine'::character varying,
    tagline character varying,
    description character varying,
    "group" character varying DEFAULT 'CanadianSME Media Group'::character varying,
    logo_id integer,
    logo_light_id integer,
    share_image_id integer,
    social_linkedin character varying,
    social_instagram character varying,
    social_x character varying,
    social_facebook character varying,
    email character varying,
    company character varying,
    address character varying,
    phones character varying,
    emails character varying,
    contact_form_url character varying,
    media_kit_url character varying,
    mailchimp_action character varying,
    google_analytics_id character varying,
    updated_at timestamp(3) with time zone,
    created_at timestamp(3) with time zone
);



CREATE SEQUENCE public.site_settings_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;



ALTER SEQUENCE public.site_settings_id_seq OWNED BY public.site_settings.id;



CREATE TABLE public.submissions (
    id integer NOT NULL,
    type public.enum_submissions_type NOT NULL,
    email character varying,
    name character varying,
    data jsonb,
    consent_given boolean,
    consent_text character varying,
    consent_at timestamp(3) with time zone,
    source character varying,
    ip_hash character varying,
    user_agent character varying,
    mailchimp character varying,
    notified character varying,
    status public.enum_submissions_status DEFAULT 'new'::public.enum_submissions_status,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL
);



CREATE SEQUENCE public.submissions_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;



ALTER SEQUENCE public.submissions_id_seq OWNED BY public.submissions.id;



CREATE TABLE public.tags (
    id integer NOT NULL,
    title character varying NOT NULL,
    generate_slug boolean DEFAULT true,
    slug character varying NOT NULL,
    description character varying,
    wp_id numeric,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL
);



CREATE SEQUENCE public.tags_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;



ALTER SEQUENCE public.tags_id_seq OWNED BY public.tags.id;



CREATE TABLE public.users (
    id integer NOT NULL,
    name character varying NOT NULL,
    author_id integer,
    updated_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    created_at timestamp(3) with time zone DEFAULT now() NOT NULL,
    enable_a_p_i_key boolean,
    api_key character varying,
    api_key_index character varying,
    email character varying NOT NULL,
    reset_password_token character varying,
    reset_password_expiration timestamp(3) with time zone,
    salt character varying,
    hash character varying,
    reset_password_requested_at timestamp(3) with time zone,
    login_attempts numeric DEFAULT 0,
    lock_until timestamp(3) with time zone
);



CREATE SEQUENCE public.users_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;



ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;



CREATE TABLE public.users_roles (
    "order" integer NOT NULL,
    parent_id integer NOT NULL,
    value public.enum_users_roles,
    id integer NOT NULL
);



CREATE SEQUENCE public.users_roles_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;



ALTER SEQUENCE public.users_roles_id_seq OWNED BY public.users_roles.id;



CREATE TABLE public.users_sessions (
    _order integer NOT NULL,
    _parent_id integer NOT NULL,
    id character varying NOT NULL,
    created_at timestamp(3) with time zone,
    expires_at timestamp(3) with time zone NOT NULL
);



ALTER TABLE ONLY public._pages_v ALTER COLUMN id SET DEFAULT nextval('public._pages_v_id_seq'::regclass);



ALTER TABLE ONLY public._posts_v ALTER COLUMN id SET DEFAULT nextval('public._posts_v_id_seq'::regclass);



ALTER TABLE ONLY public._posts_v_rels ALTER COLUMN id SET DEFAULT nextval('public._posts_v_rels_id_seq'::regclass);



ALTER TABLE ONLY public._posts_v_version_extras_key_figures ALTER COLUMN id SET DEFAULT nextval('public._posts_v_version_extras_key_figures_id_seq'::regclass);



ALTER TABLE ONLY public._posts_v_version_extras_quick_read_points ALTER COLUMN id SET DEFAULT nextval('public._posts_v_version_extras_quick_read_points_id_seq'::regclass);



ALTER TABLE ONLY public._posts_v_version_extras_sections ALTER COLUMN id SET DEFAULT nextval('public._posts_v_version_extras_sections_id_seq'::regclass);



ALTER TABLE ONLY public._posts_v_version_extras_toc_labels ALTER COLUMN id SET DEFAULT nextval('public._posts_v_version_extras_toc_labels_id_seq'::regclass);



ALTER TABLE ONLY public.about_page ALTER COLUMN id SET DEFAULT nextval('public.about_page_id_seq'::regclass);



ALTER TABLE ONLY public.advertise_page ALTER COLUMN id SET DEFAULT nextval('public.advertise_page_id_seq'::regclass);



ALTER TABLE ONLY public.audit_logs ALTER COLUMN id SET DEFAULT nextval('public.audit_logs_id_seq'::regclass);



ALTER TABLE ONLY public.authors ALTER COLUMN id SET DEFAULT nextval('public.authors_id_seq'::regclass);



ALTER TABLE ONLY public.categories ALTER COLUMN id SET DEFAULT nextval('public.categories_id_seq'::regclass);



ALTER TABLE ONLY public.contributors ALTER COLUMN id SET DEFAULT nextval('public.contributors_id_seq'::regclass);



ALTER TABLE ONLY public.homepage ALTER COLUMN id SET DEFAULT nextval('public.homepage_id_seq'::regclass);



ALTER TABLE ONLY public.homepage_rels ALTER COLUMN id SET DEFAULT nextval('public.homepage_rels_id_seq'::regclass);



ALTER TABLE ONLY public.media ALTER COLUMN id SET DEFAULT nextval('public.media_id_seq'::regclass);



ALTER TABLE ONLY public.navigation ALTER COLUMN id SET DEFAULT nextval('public.navigation_id_seq'::regclass);



ALTER TABLE ONLY public.newsletter_subscribers ALTER COLUMN id SET DEFAULT nextval('public.newsletter_subscribers_id_seq'::regclass);



ALTER TABLE ONLY public.page_texts ALTER COLUMN id SET DEFAULT nextval('public.page_texts_id_seq'::regclass);



ALTER TABLE ONLY public.pages ALTER COLUMN id SET DEFAULT nextval('public.pages_id_seq'::regclass);



ALTER TABLE ONLY public.partners ALTER COLUMN id SET DEFAULT nextval('public.partners_id_seq'::regclass);



ALTER TABLE ONLY public.payload_jobs ALTER COLUMN id SET DEFAULT nextval('public.payload_jobs_id_seq'::regclass);



ALTER TABLE ONLY public.payload_kv ALTER COLUMN id SET DEFAULT nextval('public.payload_kv_id_seq'::regclass);



ALTER TABLE ONLY public.payload_locked_documents ALTER COLUMN id SET DEFAULT nextval('public.payload_locked_documents_id_seq'::regclass);



ALTER TABLE ONLY public.payload_locked_documents_rels ALTER COLUMN id SET DEFAULT nextval('public.payload_locked_documents_rels_id_seq'::regclass);



ALTER TABLE ONLY public.payload_migrations ALTER COLUMN id SET DEFAULT nextval('public.payload_migrations_id_seq'::regclass);



ALTER TABLE ONLY public.payload_preferences ALTER COLUMN id SET DEFAULT nextval('public.payload_preferences_id_seq'::regclass);



ALTER TABLE ONLY public.payload_preferences_rels ALTER COLUMN id SET DEFAULT nextval('public.payload_preferences_rels_id_seq'::regclass);



ALTER TABLE ONLY public.podcast_episodes ALTER COLUMN id SET DEFAULT nextval('public.podcast_episodes_id_seq'::regclass);



ALTER TABLE ONLY public.posts ALTER COLUMN id SET DEFAULT nextval('public.posts_id_seq'::regclass);



ALTER TABLE ONLY public.posts_rels ALTER COLUMN id SET DEFAULT nextval('public.posts_rels_id_seq'::regclass);



ALTER TABLE ONLY public.redirects ALTER COLUMN id SET DEFAULT nextval('public.redirects_id_seq'::regclass);



ALTER TABLE ONLY public.redirects_rels ALTER COLUMN id SET DEFAULT nextval('public.redirects_rels_id_seq'::regclass);



ALTER TABLE ONLY public.site_settings ALTER COLUMN id SET DEFAULT nextval('public.site_settings_id_seq'::regclass);



ALTER TABLE ONLY public.submissions ALTER COLUMN id SET DEFAULT nextval('public.submissions_id_seq'::regclass);



ALTER TABLE ONLY public.tags ALTER COLUMN id SET DEFAULT nextval('public.tags_id_seq'::regclass);



ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);



ALTER TABLE ONLY public.users_roles ALTER COLUMN id SET DEFAULT nextval('public.users_roles_id_seq'::regclass);




