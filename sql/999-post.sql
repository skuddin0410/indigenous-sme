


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

SET default_tablespace = '';


ALTER TABLE ONLY public._pages_v
    ADD CONSTRAINT _pages_v_pkey PRIMARY KEY (id);



ALTER TABLE ONLY public._posts_v
    ADD CONSTRAINT _posts_v_pkey PRIMARY KEY (id);



ALTER TABLE ONLY public._posts_v_rels
    ADD CONSTRAINT _posts_v_rels_pkey PRIMARY KEY (id);



ALTER TABLE ONLY public._posts_v_version_extras_key_figures
    ADD CONSTRAINT _posts_v_version_extras_key_figures_pkey PRIMARY KEY (id);



ALTER TABLE ONLY public._posts_v_version_extras_quick_read_points
    ADD CONSTRAINT _posts_v_version_extras_quick_read_points_pkey PRIMARY KEY (id);



ALTER TABLE ONLY public._posts_v_version_extras_sections
    ADD CONSTRAINT _posts_v_version_extras_sections_pkey PRIMARY KEY (id);



ALTER TABLE ONLY public._posts_v_version_extras_toc_labels
    ADD CONSTRAINT _posts_v_version_extras_toc_labels_pkey PRIMARY KEY (id);



ALTER TABLE ONLY public.about_page_mission_stats
    ADD CONSTRAINT about_page_mission_stats_pkey PRIMARY KEY (id);



ALTER TABLE ONLY public.about_page
    ADD CONSTRAINT about_page_pkey PRIMARY KEY (id);



ALTER TABLE ONLY public.about_page_team_people
    ADD CONSTRAINT about_page_team_people_pkey PRIMARY KEY (id);



ALTER TABLE ONLY public.about_page_why_items
    ADD CONSTRAINT about_page_why_items_pkey PRIMARY KEY (id);



ALTER TABLE ONLY public.advertise_page_how_items
    ADD CONSTRAINT advertise_page_how_items_pkey PRIMARY KEY (id);



ALTER TABLE ONLY public.advertise_page_options_items
    ADD CONSTRAINT advertise_page_options_items_pkey PRIMARY KEY (id);



ALTER TABLE ONLY public.advertise_page
    ADD CONSTRAINT advertise_page_pkey PRIMARY KEY (id);



ALTER TABLE ONLY public.advertise_page_roles_items
    ADD CONSTRAINT advertise_page_roles_items_pkey PRIMARY KEY (id);



ALTER TABLE ONLY public.advertise_page_why_items
    ADD CONSTRAINT advertise_page_why_items_pkey PRIMARY KEY (id);



ALTER TABLE ONLY public.audit_logs
    ADD CONSTRAINT audit_logs_pkey PRIMARY KEY (id);



ALTER TABLE ONLY public.authors
    ADD CONSTRAINT authors_pkey PRIMARY KEY (id);



ALTER TABLE ONLY public.categories
    ADD CONSTRAINT categories_pkey PRIMARY KEY (id);



ALTER TABLE ONLY public.contributors
    ADD CONSTRAINT contributors_pkey PRIMARY KEY (id);



ALTER TABLE ONLY public.homepage_advertise_items
    ADD CONSTRAINT homepage_advertise_items_pkey PRIMARY KEY (id);



ALTER TABLE ONLY public.homepage
    ADD CONSTRAINT homepage_pkey PRIMARY KEY (id);



ALTER TABLE ONLY public.homepage_rels
    ADD CONSTRAINT homepage_rels_pkey PRIMARY KEY (id);



ALTER TABLE ONLY public.homepage_topics
    ADD CONSTRAINT homepage_topics_pkey PRIMARY KEY (id);



ALTER TABLE ONLY public.media
    ADD CONSTRAINT media_pkey PRIMARY KEY (id);



ALTER TABLE ONLY public.navigation_family
    ADD CONSTRAINT navigation_family_pkey PRIMARY KEY (id);



ALTER TABLE ONLY public.navigation_items
    ADD CONSTRAINT navigation_items_pkey PRIMARY KEY (id);



ALTER TABLE ONLY public.navigation
    ADD CONSTRAINT navigation_pkey PRIMARY KEY (id);



ALTER TABLE ONLY public.newsletter_subscribers
    ADD CONSTRAINT newsletter_subscribers_pkey PRIMARY KEY (id);



ALTER TABLE ONLY public.page_texts
    ADD CONSTRAINT page_texts_pkey PRIMARY KEY (id);



ALTER TABLE ONLY public.pages
    ADD CONSTRAINT pages_pkey PRIMARY KEY (id);



ALTER TABLE ONLY public.partners
    ADD CONSTRAINT partners_pkey PRIMARY KEY (id);



ALTER TABLE ONLY public.payload_jobs_log
    ADD CONSTRAINT payload_jobs_log_pkey PRIMARY KEY (id);



ALTER TABLE ONLY public.payload_jobs
    ADD CONSTRAINT payload_jobs_pkey PRIMARY KEY (id);



ALTER TABLE ONLY public.payload_kv
    ADD CONSTRAINT payload_kv_pkey PRIMARY KEY (id);



ALTER TABLE ONLY public.payload_locked_documents
    ADD CONSTRAINT payload_locked_documents_pkey PRIMARY KEY (id);



ALTER TABLE ONLY public.payload_locked_documents_rels
    ADD CONSTRAINT payload_locked_documents_rels_pkey PRIMARY KEY (id);



ALTER TABLE ONLY public.payload_migrations
    ADD CONSTRAINT payload_migrations_pkey PRIMARY KEY (id);



ALTER TABLE ONLY public.payload_preferences
    ADD CONSTRAINT payload_preferences_pkey PRIMARY KEY (id);



ALTER TABLE ONLY public.payload_preferences_rels
    ADD CONSTRAINT payload_preferences_rels_pkey PRIMARY KEY (id);



ALTER TABLE ONLY public.podcast_episodes
    ADD CONSTRAINT podcast_episodes_pkey PRIMARY KEY (id);



ALTER TABLE ONLY public.posts_extras_key_figures
    ADD CONSTRAINT posts_extras_key_figures_pkey PRIMARY KEY (id);



ALTER TABLE ONLY public.posts_extras_quick_read_points
    ADD CONSTRAINT posts_extras_quick_read_points_pkey PRIMARY KEY (id);



ALTER TABLE ONLY public.posts_extras_sections
    ADD CONSTRAINT posts_extras_sections_pkey PRIMARY KEY (id);



ALTER TABLE ONLY public.posts_extras_toc_labels
    ADD CONSTRAINT posts_extras_toc_labels_pkey PRIMARY KEY (id);



ALTER TABLE ONLY public.posts
    ADD CONSTRAINT posts_pkey PRIMARY KEY (id);



ALTER TABLE ONLY public.posts_rels
    ADD CONSTRAINT posts_rels_pkey PRIMARY KEY (id);



ALTER TABLE ONLY public.redirects
    ADD CONSTRAINT redirects_pkey PRIMARY KEY (id);



ALTER TABLE ONLY public.redirects_rels
    ADD CONSTRAINT redirects_rels_pkey PRIMARY KEY (id);



ALTER TABLE ONLY public.site_settings
    ADD CONSTRAINT site_settings_pkey PRIMARY KEY (id);



ALTER TABLE ONLY public.submissions
    ADD CONSTRAINT submissions_pkey PRIMARY KEY (id);



ALTER TABLE ONLY public.tags
    ADD CONSTRAINT tags_pkey PRIMARY KEY (id);



ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);



ALTER TABLE ONLY public.users_roles
    ADD CONSTRAINT users_roles_pkey PRIMARY KEY (id);



ALTER TABLE ONLY public.users_sessions
    ADD CONSTRAINT users_sessions_pkey PRIMARY KEY (id);



CREATE INDEX _pages_v_autosave_idx ON public._pages_v USING btree (autosave);



CREATE INDEX _pages_v_created_at_idx ON public._pages_v USING btree (created_at);



CREATE INDEX _pages_v_latest_idx ON public._pages_v USING btree (latest);



CREATE INDEX _pages_v_parent_idx ON public._pages_v USING btree (parent_id);



CREATE INDEX _pages_v_updated_at_idx ON public._pages_v USING btree (updated_at);



CREATE INDEX _pages_v_version_meta_version_meta_image_idx ON public._pages_v USING btree (version_meta_image_id);



CREATE INDEX _pages_v_version_version__status_idx ON public._pages_v USING btree (version__status);



CREATE INDEX _pages_v_version_version_created_at_idx ON public._pages_v USING btree (version_created_at);



CREATE INDEX _pages_v_version_version_featured_image_idx ON public._pages_v USING btree (version_featured_image_id);



CREATE INDEX _pages_v_version_version_province_guide_idx ON public._pages_v USING btree (version_province_guide);



CREATE INDEX _pages_v_version_version_slug_idx ON public._pages_v USING btree (version_slug);



CREATE INDEX _pages_v_version_version_updated_at_idx ON public._pages_v USING btree (version_updated_at);



CREATE INDEX _pages_v_version_version_wp_id_idx ON public._pages_v USING btree (version_wp_id);



CREATE INDEX _posts_v_autosave_idx ON public._posts_v USING btree (autosave);



CREATE INDEX _posts_v_created_at_idx ON public._posts_v USING btree (created_at);



CREATE INDEX _posts_v_latest_idx ON public._posts_v USING btree (latest);



CREATE INDEX _posts_v_parent_idx ON public._posts_v USING btree (parent_id);



CREATE INDEX _posts_v_rels_authors_id_idx ON public._posts_v_rels USING btree (authors_id);



CREATE INDEX _posts_v_rels_categories_id_idx ON public._posts_v_rels USING btree (categories_id);



CREATE INDEX _posts_v_rels_order_idx ON public._posts_v_rels USING btree ("order");



CREATE INDEX _posts_v_rels_parent_idx ON public._posts_v_rels USING btree (parent_id);



CREATE INDEX _posts_v_rels_path_idx ON public._posts_v_rels USING btree (path);



CREATE INDEX _posts_v_rels_posts_id_idx ON public._posts_v_rels USING btree (posts_id);



CREATE INDEX _posts_v_rels_tags_id_idx ON public._posts_v_rels USING btree (tags_id);



CREATE INDEX _posts_v_updated_at_idx ON public._posts_v USING btree (updated_at);



CREATE INDEX _posts_v_version_extras_key_figures_order_idx ON public._posts_v_version_extras_key_figures USING btree (_order);



CREATE INDEX _posts_v_version_extras_key_figures_parent_id_idx ON public._posts_v_version_extras_key_figures USING btree (_parent_id);



CREATE INDEX _posts_v_version_extras_quick_read_points_order_idx ON public._posts_v_version_extras_quick_read_points USING btree (_order);



CREATE INDEX _posts_v_version_extras_quick_read_points_parent_id_idx ON public._posts_v_version_extras_quick_read_points USING btree (_parent_id);



CREATE INDEX _posts_v_version_extras_sections_order_idx ON public._posts_v_version_extras_sections USING btree (_order);



CREATE INDEX _posts_v_version_extras_sections_parent_id_idx ON public._posts_v_version_extras_sections USING btree (_parent_id);



CREATE INDEX _posts_v_version_extras_toc_labels_order_idx ON public._posts_v_version_extras_toc_labels USING btree (_order);



CREATE INDEX _posts_v_version_extras_toc_labels_parent_id_idx ON public._posts_v_version_extras_toc_labels USING btree (_parent_id);



CREATE INDEX _posts_v_version_meta_version_meta_image_idx ON public._posts_v USING btree (version_meta_image_id);



CREATE INDEX _posts_v_version_version__status_idx ON public._posts_v USING btree (version__status);



CREATE INDEX _posts_v_version_version_audio_idx ON public._posts_v USING btree (version_audio_id);



CREATE INDEX _posts_v_version_version_created_at_idx ON public._posts_v USING btree (version_created_at);



CREATE INDEX _posts_v_version_version_created_by_idx ON public._posts_v USING btree (version_created_by_id);



CREATE INDEX _posts_v_version_version_featured_image_idx ON public._posts_v USING btree (version_featured_image_id);



CREATE INDEX _posts_v_version_version_is_editors_pick_idx ON public._posts_v USING btree (version_is_editors_pick);



CREATE INDEX _posts_v_version_version_is_featured_idx ON public._posts_v USING btree (version_is_featured);



CREATE INDEX _posts_v_version_version_primary_category_idx ON public._posts_v USING btree (version_primary_category_id);



CREATE INDEX _posts_v_version_version_published_at_idx ON public._posts_v USING btree (version_published_at);



CREATE INDEX _posts_v_version_version_slug_idx ON public._posts_v USING btree (version_slug);



CREATE INDEX _posts_v_version_version_updated_at_idx ON public._posts_v USING btree (version_updated_at);



CREATE INDEX _posts_v_version_version_wp_id_idx ON public._posts_v USING btree (version_wp_id);



CREATE INDEX about_page_hero_hero_image_idx ON public.about_page USING btree (hero_image_id);



CREATE INDEX about_page_mission_stats_order_idx ON public.about_page_mission_stats USING btree (_order);



CREATE INDEX about_page_mission_stats_parent_id_idx ON public.about_page_mission_stats USING btree (_parent_id);



CREATE INDEX about_page_team_people_order_idx ON public.about_page_team_people USING btree (_order);



CREATE INDEX about_page_team_people_parent_id_idx ON public.about_page_team_people USING btree (_parent_id);



CREATE INDEX about_page_team_people_photo_idx ON public.about_page_team_people USING btree (photo_id);



CREATE INDEX about_page_why_items_order_idx ON public.about_page_why_items USING btree (_order);



CREATE INDEX about_page_why_items_parent_id_idx ON public.about_page_why_items USING btree (_parent_id);



CREATE INDEX advertise_page_how_items_order_idx ON public.advertise_page_how_items USING btree (_order);



CREATE INDEX advertise_page_how_items_parent_id_idx ON public.advertise_page_how_items USING btree (_parent_id);



CREATE INDEX advertise_page_options_items_order_idx ON public.advertise_page_options_items USING btree (_order);



CREATE INDEX advertise_page_options_items_parent_id_idx ON public.advertise_page_options_items USING btree (_parent_id);



CREATE INDEX advertise_page_roles_items_order_idx ON public.advertise_page_roles_items USING btree (_order);



CREATE INDEX advertise_page_roles_items_parent_id_idx ON public.advertise_page_roles_items USING btree (_parent_id);



CREATE INDEX advertise_page_why_items_order_idx ON public.advertise_page_why_items USING btree (_order);



CREATE INDEX advertise_page_why_items_parent_id_idx ON public.advertise_page_why_items USING btree (_parent_id);



CREATE INDEX audit_logs_action_idx ON public.audit_logs USING btree (action);



CREATE INDEX audit_logs_collection_idx ON public.audit_logs USING btree (collection);



CREATE INDEX audit_logs_created_at_idx ON public.audit_logs USING btree (created_at);



CREATE INDEX audit_logs_doc_id_idx ON public.audit_logs USING btree (doc_id);



CREATE INDEX audit_logs_updated_at_idx ON public.audit_logs USING btree (updated_at);



CREATE INDEX audit_logs_user_email_idx ON public.audit_logs USING btree (user_email);



CREATE INDEX audit_logs_user_idx ON public.audit_logs USING btree (user_id);



CREATE INDEX authors_avatar_idx ON public.authors USING btree (avatar_id);



CREATE INDEX authors_created_at_idx ON public.authors USING btree (created_at);



CREATE UNIQUE INDEX authors_slug_idx ON public.authors USING btree (slug);



CREATE INDEX authors_updated_at_idx ON public.authors USING btree (updated_at);



CREATE UNIQUE INDEX authors_wp_id_idx ON public.authors USING btree (wp_id);



CREATE INDEX categories_created_at_idx ON public.categories USING btree (created_at);



CREATE INDEX categories_meta_meta_image_idx ON public.categories USING btree (meta_image_id);



CREATE INDEX categories_parent_idx ON public.categories USING btree (parent_id);



CREATE INDEX categories_path_idx ON public.categories USING btree (path);



CREATE UNIQUE INDEX categories_slug_idx ON public.categories USING btree (slug);



CREATE INDEX categories_updated_at_idx ON public.categories USING btree (updated_at);



CREATE UNIQUE INDEX categories_wp_id_idx ON public.categories USING btree (wp_id);



CREATE INDEX contributors_created_at_idx ON public.contributors USING btree (created_at);



CREATE INDEX contributors_image_idx ON public.contributors USING btree (image_id);



CREATE INDEX contributors_order_idx ON public.contributors USING btree ("order");



CREATE INDEX contributors_updated_at_idx ON public.contributors USING btree (updated_at);



CREATE INDEX homepage_advertise_items_order_idx ON public.homepage_advertise_items USING btree (_order);



CREATE INDEX homepage_advertise_items_parent_id_idx ON public.homepage_advertise_items USING btree (_parent_id);



CREATE INDEX homepage_header_ad_header_ad_image_idx ON public.homepage USING btree (header_ad_image_id);



CREATE INDEX homepage_leaderboard_leaderboard_image_idx ON public.homepage USING btree (leaderboard_image_id);



CREATE INDEX homepage_magazine_magazine_cover_idx ON public.homepage USING btree (magazine_cover_id);



CREATE INDEX homepage_rels_categories_id_idx ON public.homepage_rels USING btree (categories_id);



CREATE INDEX homepage_rels_order_idx ON public.homepage_rels USING btree ("order");



CREATE INDEX homepage_rels_parent_idx ON public.homepage_rels USING btree (parent_id);



CREATE INDEX homepage_rels_path_idx ON public.homepage_rels USING btree (path);



CREATE INDEX homepage_rels_posts_id_idx ON public.homepage_rels USING btree (posts_id);



CREATE INDEX homepage_sidebar_sidebar_image_idx ON public.homepage USING btree (sidebar_image_id);



CREATE INDEX homepage_topics_category_idx ON public.homepage_topics USING btree (category_id);



CREATE INDEX homepage_topics_order_idx ON public.homepage_topics USING btree (_order);



CREATE INDEX homepage_topics_parent_id_idx ON public.homepage_topics USING btree (_parent_id);



CREATE INDEX media_created_at_idx ON public.media USING btree (created_at);



CREATE INDEX media_created_by_idx ON public.media USING btree (created_by_id);



CREATE UNIQUE INDEX media_filename_idx ON public.media USING btree (filename);



CREATE INDEX media_sizes_card_sizes_card_filename_idx ON public.media USING btree (sizes_card_filename);



CREATE INDEX media_sizes_large_sizes_large_filename_idx ON public.media USING btree (sizes_large_filename);



CREATE INDEX media_sizes_og_sizes_og_filename_idx ON public.media USING btree (sizes_og_filename);



CREATE INDEX media_sizes_thumbnail_sizes_thumbnail_filename_idx ON public.media USING btree (sizes_thumbnail_filename);



CREATE INDEX media_sizes_xlarge_sizes_xlarge_filename_idx ON public.media USING btree (sizes_xlarge_filename);



CREATE INDEX media_updated_at_idx ON public.media USING btree (updated_at);



CREATE UNIQUE INDEX media_wp_id_idx ON public.media USING btree (wp_id);



CREATE INDEX media_wp_url_idx ON public.media USING btree (wp_url);



CREATE INDEX navigation_family_order_idx ON public.navigation_family USING btree (_order);



CREATE INDEX navigation_family_parent_id_idx ON public.navigation_family USING btree (_parent_id);



CREATE INDEX navigation_items_order_idx ON public.navigation_items USING btree (_order);



CREATE INDEX navigation_items_parent_id_idx ON public.navigation_items USING btree (_parent_id);



CREATE INDEX newsletter_subscribers_created_at_idx ON public.newsletter_subscribers USING btree (created_at);



CREATE UNIQUE INDEX newsletter_subscribers_email_idx ON public.newsletter_subscribers USING btree (email);



CREATE INDEX newsletter_subscribers_status_idx ON public.newsletter_subscribers USING btree (status);



CREATE INDEX newsletter_subscribers_updated_at_idx ON public.newsletter_subscribers USING btree (updated_at);



CREATE INDEX pages__status_idx ON public.pages USING btree (_status);



CREATE INDEX pages_created_at_idx ON public.pages USING btree (created_at);



CREATE INDEX pages_featured_image_idx ON public.pages USING btree (featured_image_id);



CREATE INDEX pages_meta_meta_image_idx ON public.pages USING btree (meta_image_id);



CREATE INDEX pages_province_guide_idx ON public.pages USING btree (province_guide);



CREATE UNIQUE INDEX pages_slug_idx ON public.pages USING btree (slug);



CREATE INDEX pages_updated_at_idx ON public.pages USING btree (updated_at);



CREATE UNIQUE INDEX pages_wp_id_idx ON public.pages USING btree (wp_id);



CREATE INDEX partners_created_at_idx ON public.partners USING btree (created_at);



CREATE INDEX partners_logo_idx ON public.partners USING btree (logo_id);



CREATE INDEX partners_order_idx ON public.partners USING btree ("order");



CREATE INDEX partners_updated_at_idx ON public.partners USING btree (updated_at);



CREATE INDEX payload_jobs_completed_at_idx ON public.payload_jobs USING btree (completed_at);



CREATE INDEX payload_jobs_created_at_idx ON public.payload_jobs USING btree (created_at);



CREATE INDEX payload_jobs_has_error_idx ON public.payload_jobs USING btree (has_error);



CREATE INDEX payload_jobs_log_order_idx ON public.payload_jobs_log USING btree (_order);



CREATE INDEX payload_jobs_log_parent_id_idx ON public.payload_jobs_log USING btree (_parent_id);



CREATE INDEX payload_jobs_processing_idx ON public.payload_jobs USING btree (processing);



CREATE INDEX payload_jobs_queue_idx ON public.payload_jobs USING btree (queue);



CREATE INDEX payload_jobs_task_slug_idx ON public.payload_jobs USING btree (task_slug);



CREATE INDEX payload_jobs_total_tried_idx ON public.payload_jobs USING btree (total_tried);



CREATE INDEX payload_jobs_updated_at_idx ON public.payload_jobs USING btree (updated_at);



CREATE INDEX payload_jobs_wait_until_idx ON public.payload_jobs USING btree (wait_until);



CREATE UNIQUE INDEX payload_kv_key_idx ON public.payload_kv USING btree (key);



CREATE INDEX payload_locked_documents_created_at_idx ON public.payload_locked_documents USING btree (created_at);



CREATE INDEX payload_locked_documents_global_slug_idx ON public.payload_locked_documents USING btree (global_slug);



CREATE INDEX payload_locked_documents_rels_audit_logs_id_idx ON public.payload_locked_documents_rels USING btree (audit_logs_id);



CREATE INDEX payload_locked_documents_rels_authors_id_idx ON public.payload_locked_documents_rels USING btree (authors_id);



CREATE INDEX payload_locked_documents_rels_categories_id_idx ON public.payload_locked_documents_rels USING btree (categories_id);



CREATE INDEX payload_locked_documents_rels_contributors_id_idx ON public.payload_locked_documents_rels USING btree (contributors_id);



CREATE INDEX payload_locked_documents_rels_media_id_idx ON public.payload_locked_documents_rels USING btree (media_id);



CREATE INDEX payload_locked_documents_rels_newsletter_subscribers_id_idx ON public.payload_locked_documents_rels USING btree (newsletter_subscribers_id);



CREATE INDEX payload_locked_documents_rels_order_idx ON public.payload_locked_documents_rels USING btree ("order");



CREATE INDEX payload_locked_documents_rels_pages_id_idx ON public.payload_locked_documents_rels USING btree (pages_id);



CREATE INDEX payload_locked_documents_rels_parent_idx ON public.payload_locked_documents_rels USING btree (parent_id);



CREATE INDEX payload_locked_documents_rels_partners_id_idx ON public.payload_locked_documents_rels USING btree (partners_id);



CREATE INDEX payload_locked_documents_rels_path_idx ON public.payload_locked_documents_rels USING btree (path);



CREATE INDEX payload_locked_documents_rels_podcast_episodes_id_idx ON public.payload_locked_documents_rels USING btree (podcast_episodes_id);



CREATE INDEX payload_locked_documents_rels_posts_id_idx ON public.payload_locked_documents_rels USING btree (posts_id);



CREATE INDEX payload_locked_documents_rels_redirects_id_idx ON public.payload_locked_documents_rels USING btree (redirects_id);



CREATE INDEX payload_locked_documents_rels_submissions_id_idx ON public.payload_locked_documents_rels USING btree (submissions_id);



CREATE INDEX payload_locked_documents_rels_tags_id_idx ON public.payload_locked_documents_rels USING btree (tags_id);



CREATE INDEX payload_locked_documents_rels_users_id_idx ON public.payload_locked_documents_rels USING btree (users_id);



CREATE INDEX payload_locked_documents_updated_at_idx ON public.payload_locked_documents USING btree (updated_at);



CREATE INDEX payload_migrations_created_at_idx ON public.payload_migrations USING btree (created_at);



CREATE INDEX payload_migrations_updated_at_idx ON public.payload_migrations USING btree (updated_at);



CREATE INDEX payload_preferences_created_at_idx ON public.payload_preferences USING btree (created_at);



CREATE INDEX payload_preferences_key_idx ON public.payload_preferences USING btree (key);



CREATE INDEX payload_preferences_rels_order_idx ON public.payload_preferences_rels USING btree ("order");



CREATE INDEX payload_preferences_rels_parent_idx ON public.payload_preferences_rels USING btree (parent_id);



CREATE INDEX payload_preferences_rels_path_idx ON public.payload_preferences_rels USING btree (path);



CREATE INDEX payload_preferences_rels_users_id_idx ON public.payload_preferences_rels USING btree (users_id);



CREATE INDEX payload_preferences_updated_at_idx ON public.payload_preferences USING btree (updated_at);



CREATE INDEX podcast_episodes_created_at_idx ON public.podcast_episodes USING btree (created_at);



CREATE INDEX podcast_episodes_image_idx ON public.podcast_episodes USING btree (image_id);



CREATE INDEX podcast_episodes_number_idx ON public.podcast_episodes USING btree (number);



CREATE INDEX podcast_episodes_updated_at_idx ON public.podcast_episodes USING btree (updated_at);



CREATE INDEX posts__status_idx ON public.posts USING btree (_status);



CREATE INDEX posts_audio_idx ON public.posts USING btree (audio_id);



CREATE INDEX posts_created_at_idx ON public.posts USING btree (created_at);



CREATE INDEX posts_created_by_idx ON public.posts USING btree (created_by_id);



CREATE INDEX posts_extras_key_figures_order_idx ON public.posts_extras_key_figures USING btree (_order);



CREATE INDEX posts_extras_key_figures_parent_id_idx ON public.posts_extras_key_figures USING btree (_parent_id);



CREATE INDEX posts_extras_quick_read_points_order_idx ON public.posts_extras_quick_read_points USING btree (_order);



CREATE INDEX posts_extras_quick_read_points_parent_id_idx ON public.posts_extras_quick_read_points USING btree (_parent_id);



CREATE INDEX posts_extras_sections_order_idx ON public.posts_extras_sections USING btree (_order);



CREATE INDEX posts_extras_sections_parent_id_idx ON public.posts_extras_sections USING btree (_parent_id);



CREATE INDEX posts_extras_toc_labels_order_idx ON public.posts_extras_toc_labels USING btree (_order);



CREATE INDEX posts_extras_toc_labels_parent_id_idx ON public.posts_extras_toc_labels USING btree (_parent_id);



CREATE INDEX posts_featured_image_idx ON public.posts USING btree (featured_image_id);



CREATE INDEX posts_is_editors_pick_idx ON public.posts USING btree (is_editors_pick);



CREATE INDEX posts_is_featured_idx ON public.posts USING btree (is_featured);



CREATE INDEX posts_meta_meta_image_idx ON public.posts USING btree (meta_image_id);



CREATE INDEX posts_primary_category_idx ON public.posts USING btree (primary_category_id);



CREATE INDEX posts_published_at_idx ON public.posts USING btree (published_at);



CREATE INDEX posts_rels_authors_id_idx ON public.posts_rels USING btree (authors_id);



CREATE INDEX posts_rels_categories_id_idx ON public.posts_rels USING btree (categories_id);



CREATE INDEX posts_rels_order_idx ON public.posts_rels USING btree ("order");



CREATE INDEX posts_rels_parent_idx ON public.posts_rels USING btree (parent_id);



CREATE INDEX posts_rels_path_idx ON public.posts_rels USING btree (path);



CREATE INDEX posts_rels_posts_id_idx ON public.posts_rels USING btree (posts_id);



CREATE INDEX posts_rels_tags_id_idx ON public.posts_rels USING btree (tags_id);



CREATE INDEX posts_search_tsv_idx ON public.posts USING gin (public.isme_post_tsv((title)::text, (excerpt)::text, (legacy_html)::text, content));



CREATE UNIQUE INDEX posts_slug_idx ON public.posts USING btree (slug);



CREATE INDEX posts_updated_at_idx ON public.posts USING btree (updated_at);



CREATE UNIQUE INDEX posts_wp_id_idx ON public.posts USING btree (wp_id);



CREATE INDEX redirects_created_at_idx ON public.redirects USING btree (created_at);



CREATE UNIQUE INDEX redirects_from_idx ON public.redirects USING btree ("from");



CREATE INDEX redirects_rels_order_idx ON public.redirects_rels USING btree ("order");



CREATE INDEX redirects_rels_pages_id_idx ON public.redirects_rels USING btree (pages_id);



CREATE INDEX redirects_rels_parent_idx ON public.redirects_rels USING btree (parent_id);



CREATE INDEX redirects_rels_path_idx ON public.redirects_rels USING btree (path);



CREATE INDEX redirects_rels_posts_id_idx ON public.redirects_rels USING btree (posts_id);



CREATE INDEX redirects_updated_at_idx ON public.redirects USING btree (updated_at);



CREATE INDEX site_settings_logo_idx ON public.site_settings USING btree (logo_id);



CREATE INDEX site_settings_logo_light_idx ON public.site_settings USING btree (logo_light_id);



CREATE INDEX site_settings_share_image_idx ON public.site_settings USING btree (share_image_id);



CREATE INDEX submissions_created_at_idx ON public.submissions USING btree (created_at);



CREATE INDEX submissions_email_idx ON public.submissions USING btree (email);



CREATE INDEX submissions_ip_hash_idx ON public.submissions USING btree (ip_hash);



CREATE INDEX submissions_status_idx ON public.submissions USING btree (status);



CREATE INDEX submissions_type_idx ON public.submissions USING btree (type);



CREATE INDEX submissions_updated_at_idx ON public.submissions USING btree (updated_at);



CREATE INDEX tags_created_at_idx ON public.tags USING btree (created_at);



CREATE UNIQUE INDEX tags_slug_idx ON public.tags USING btree (slug);



CREATE INDEX tags_updated_at_idx ON public.tags USING btree (updated_at);



CREATE UNIQUE INDEX tags_wp_id_idx ON public.tags USING btree (wp_id);



CREATE INDEX users_author_idx ON public.users USING btree (author_id);



CREATE INDEX users_created_at_idx ON public.users USING btree (created_at);



CREATE UNIQUE INDEX users_email_idx ON public.users USING btree (email);



CREATE INDEX users_roles_order_idx ON public.users_roles USING btree ("order");



CREATE INDEX users_roles_parent_idx ON public.users_roles USING btree (parent_id);



CREATE INDEX users_sessions_order_idx ON public.users_sessions USING btree (_order);



CREATE INDEX users_sessions_parent_id_idx ON public.users_sessions USING btree (_parent_id);



CREATE INDEX users_updated_at_idx ON public.users USING btree (updated_at);



ALTER TABLE ONLY public._pages_v
    ADD CONSTRAINT _pages_v_parent_id_pages_id_fk FOREIGN KEY (parent_id) REFERENCES public.pages(id) ON DELETE SET NULL;



ALTER TABLE ONLY public._pages_v
    ADD CONSTRAINT _pages_v_version_featured_image_id_media_id_fk FOREIGN KEY (version_featured_image_id) REFERENCES public.media(id) ON DELETE SET NULL;



ALTER TABLE ONLY public._pages_v
    ADD CONSTRAINT _pages_v_version_meta_image_id_media_id_fk FOREIGN KEY (version_meta_image_id) REFERENCES public.media(id) ON DELETE SET NULL;



ALTER TABLE ONLY public._posts_v
    ADD CONSTRAINT _posts_v_parent_id_posts_id_fk FOREIGN KEY (parent_id) REFERENCES public.posts(id) ON DELETE SET NULL;



ALTER TABLE ONLY public._posts_v_rels
    ADD CONSTRAINT _posts_v_rels_authors_fk FOREIGN KEY (authors_id) REFERENCES public.authors(id) ON DELETE CASCADE;



ALTER TABLE ONLY public._posts_v_rels
    ADD CONSTRAINT _posts_v_rels_categories_fk FOREIGN KEY (categories_id) REFERENCES public.categories(id) ON DELETE CASCADE;



ALTER TABLE ONLY public._posts_v_rels
    ADD CONSTRAINT _posts_v_rels_parent_fk FOREIGN KEY (parent_id) REFERENCES public._posts_v(id) ON DELETE CASCADE;



ALTER TABLE ONLY public._posts_v_rels
    ADD CONSTRAINT _posts_v_rels_posts_fk FOREIGN KEY (posts_id) REFERENCES public.posts(id) ON DELETE CASCADE;



ALTER TABLE ONLY public._posts_v_rels
    ADD CONSTRAINT _posts_v_rels_tags_fk FOREIGN KEY (tags_id) REFERENCES public.tags(id) ON DELETE CASCADE;



ALTER TABLE ONLY public._posts_v
    ADD CONSTRAINT _posts_v_version_audio_id_media_id_fk FOREIGN KEY (version_audio_id) REFERENCES public.media(id) ON DELETE SET NULL;



ALTER TABLE ONLY public._posts_v
    ADD CONSTRAINT _posts_v_version_created_by_id_users_id_fk FOREIGN KEY (version_created_by_id) REFERENCES public.users(id) ON DELETE SET NULL;



ALTER TABLE ONLY public._posts_v_version_extras_key_figures
    ADD CONSTRAINT _posts_v_version_extras_key_figures_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public._posts_v(id) ON DELETE CASCADE;



ALTER TABLE ONLY public._posts_v_version_extras_quick_read_points
    ADD CONSTRAINT _posts_v_version_extras_quick_read_points_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public._posts_v(id) ON DELETE CASCADE;



ALTER TABLE ONLY public._posts_v_version_extras_sections
    ADD CONSTRAINT _posts_v_version_extras_sections_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public._posts_v(id) ON DELETE CASCADE;



ALTER TABLE ONLY public._posts_v_version_extras_toc_labels
    ADD CONSTRAINT _posts_v_version_extras_toc_labels_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public._posts_v(id) ON DELETE CASCADE;



ALTER TABLE ONLY public._posts_v
    ADD CONSTRAINT _posts_v_version_featured_image_id_media_id_fk FOREIGN KEY (version_featured_image_id) REFERENCES public.media(id) ON DELETE SET NULL;



ALTER TABLE ONLY public._posts_v
    ADD CONSTRAINT _posts_v_version_meta_image_id_media_id_fk FOREIGN KEY (version_meta_image_id) REFERENCES public.media(id) ON DELETE SET NULL;



ALTER TABLE ONLY public._posts_v
    ADD CONSTRAINT _posts_v_version_primary_category_id_categories_id_fk FOREIGN KEY (version_primary_category_id) REFERENCES public.categories(id) ON DELETE SET NULL;



ALTER TABLE ONLY public.about_page
    ADD CONSTRAINT about_page_hero_image_id_media_id_fk FOREIGN KEY (hero_image_id) REFERENCES public.media(id) ON DELETE SET NULL;



ALTER TABLE ONLY public.about_page_mission_stats
    ADD CONSTRAINT about_page_mission_stats_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.about_page(id) ON DELETE CASCADE;



ALTER TABLE ONLY public.about_page_team_people
    ADD CONSTRAINT about_page_team_people_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.about_page(id) ON DELETE CASCADE;



ALTER TABLE ONLY public.about_page_team_people
    ADD CONSTRAINT about_page_team_people_photo_id_media_id_fk FOREIGN KEY (photo_id) REFERENCES public.media(id) ON DELETE SET NULL;



ALTER TABLE ONLY public.about_page_why_items
    ADD CONSTRAINT about_page_why_items_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.about_page(id) ON DELETE CASCADE;



ALTER TABLE ONLY public.advertise_page_how_items
    ADD CONSTRAINT advertise_page_how_items_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.advertise_page(id) ON DELETE CASCADE;



ALTER TABLE ONLY public.advertise_page_options_items
    ADD CONSTRAINT advertise_page_options_items_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.advertise_page(id) ON DELETE CASCADE;



ALTER TABLE ONLY public.advertise_page_roles_items
    ADD CONSTRAINT advertise_page_roles_items_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.advertise_page(id) ON DELETE CASCADE;



ALTER TABLE ONLY public.advertise_page_why_items
    ADD CONSTRAINT advertise_page_why_items_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.advertise_page(id) ON DELETE CASCADE;



ALTER TABLE ONLY public.audit_logs
    ADD CONSTRAINT audit_logs_user_id_users_id_fk FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE SET NULL;



ALTER TABLE ONLY public.authors
    ADD CONSTRAINT authors_avatar_id_media_id_fk FOREIGN KEY (avatar_id) REFERENCES public.media(id) ON DELETE SET NULL;



ALTER TABLE ONLY public.categories
    ADD CONSTRAINT categories_meta_image_id_media_id_fk FOREIGN KEY (meta_image_id) REFERENCES public.media(id) ON DELETE SET NULL;



ALTER TABLE ONLY public.categories
    ADD CONSTRAINT categories_parent_id_categories_id_fk FOREIGN KEY (parent_id) REFERENCES public.categories(id) ON DELETE SET NULL;



ALTER TABLE ONLY public.contributors
    ADD CONSTRAINT contributors_image_id_media_id_fk FOREIGN KEY (image_id) REFERENCES public.media(id) ON DELETE SET NULL;



ALTER TABLE ONLY public.homepage_advertise_items
    ADD CONSTRAINT homepage_advertise_items_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.homepage(id) ON DELETE CASCADE;



ALTER TABLE ONLY public.homepage
    ADD CONSTRAINT homepage_header_ad_image_id_media_id_fk FOREIGN KEY (header_ad_image_id) REFERENCES public.media(id) ON DELETE SET NULL;



ALTER TABLE ONLY public.homepage
    ADD CONSTRAINT homepage_leaderboard_image_id_media_id_fk FOREIGN KEY (leaderboard_image_id) REFERENCES public.media(id) ON DELETE SET NULL;



ALTER TABLE ONLY public.homepage
    ADD CONSTRAINT homepage_magazine_cover_id_media_id_fk FOREIGN KEY (magazine_cover_id) REFERENCES public.media(id) ON DELETE SET NULL;



ALTER TABLE ONLY public.homepage_rels
    ADD CONSTRAINT homepage_rels_categories_fk FOREIGN KEY (categories_id) REFERENCES public.categories(id) ON DELETE CASCADE;



ALTER TABLE ONLY public.homepage_rels
    ADD CONSTRAINT homepage_rels_parent_fk FOREIGN KEY (parent_id) REFERENCES public.homepage(id) ON DELETE CASCADE;



ALTER TABLE ONLY public.homepage_rels
    ADD CONSTRAINT homepage_rels_posts_fk FOREIGN KEY (posts_id) REFERENCES public.posts(id) ON DELETE CASCADE;



ALTER TABLE ONLY public.homepage
    ADD CONSTRAINT homepage_sidebar_image_id_media_id_fk FOREIGN KEY (sidebar_image_id) REFERENCES public.media(id) ON DELETE SET NULL;



ALTER TABLE ONLY public.homepage_topics
    ADD CONSTRAINT homepage_topics_category_id_categories_id_fk FOREIGN KEY (category_id) REFERENCES public.categories(id) ON DELETE SET NULL;



ALTER TABLE ONLY public.homepage_topics
    ADD CONSTRAINT homepage_topics_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.homepage(id) ON DELETE CASCADE;



ALTER TABLE ONLY public.media
    ADD CONSTRAINT media_created_by_id_users_id_fk FOREIGN KEY (created_by_id) REFERENCES public.users(id) ON DELETE SET NULL;



ALTER TABLE ONLY public.navigation_family
    ADD CONSTRAINT navigation_family_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.navigation(id) ON DELETE CASCADE;



ALTER TABLE ONLY public.navigation_items
    ADD CONSTRAINT navigation_items_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.navigation(id) ON DELETE CASCADE;



ALTER TABLE ONLY public.pages
    ADD CONSTRAINT pages_featured_image_id_media_id_fk FOREIGN KEY (featured_image_id) REFERENCES public.media(id) ON DELETE SET NULL;



ALTER TABLE ONLY public.pages
    ADD CONSTRAINT pages_meta_image_id_media_id_fk FOREIGN KEY (meta_image_id) REFERENCES public.media(id) ON DELETE SET NULL;



ALTER TABLE ONLY public.partners
    ADD CONSTRAINT partners_logo_id_media_id_fk FOREIGN KEY (logo_id) REFERENCES public.media(id) ON DELETE SET NULL;



ALTER TABLE ONLY public.payload_jobs_log
    ADD CONSTRAINT payload_jobs_log_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.payload_jobs(id) ON DELETE CASCADE;



ALTER TABLE ONLY public.payload_locked_documents_rels
    ADD CONSTRAINT payload_locked_documents_rels_audit_logs_fk FOREIGN KEY (audit_logs_id) REFERENCES public.audit_logs(id) ON DELETE CASCADE;



ALTER TABLE ONLY public.payload_locked_documents_rels
    ADD CONSTRAINT payload_locked_documents_rels_authors_fk FOREIGN KEY (authors_id) REFERENCES public.authors(id) ON DELETE CASCADE;



ALTER TABLE ONLY public.payload_locked_documents_rels
    ADD CONSTRAINT payload_locked_documents_rels_categories_fk FOREIGN KEY (categories_id) REFERENCES public.categories(id) ON DELETE CASCADE;



ALTER TABLE ONLY public.payload_locked_documents_rels
    ADD CONSTRAINT payload_locked_documents_rels_contributors_fk FOREIGN KEY (contributors_id) REFERENCES public.contributors(id) ON DELETE CASCADE;



ALTER TABLE ONLY public.payload_locked_documents_rels
    ADD CONSTRAINT payload_locked_documents_rels_media_fk FOREIGN KEY (media_id) REFERENCES public.media(id) ON DELETE CASCADE;



ALTER TABLE ONLY public.payload_locked_documents_rels
    ADD CONSTRAINT payload_locked_documents_rels_newsletter_subscribers_fk FOREIGN KEY (newsletter_subscribers_id) REFERENCES public.newsletter_subscribers(id) ON DELETE CASCADE;



ALTER TABLE ONLY public.payload_locked_documents_rels
    ADD CONSTRAINT payload_locked_documents_rels_pages_fk FOREIGN KEY (pages_id) REFERENCES public.pages(id) ON DELETE CASCADE;



ALTER TABLE ONLY public.payload_locked_documents_rels
    ADD CONSTRAINT payload_locked_documents_rels_parent_fk FOREIGN KEY (parent_id) REFERENCES public.payload_locked_documents(id) ON DELETE CASCADE;



ALTER TABLE ONLY public.payload_locked_documents_rels
    ADD CONSTRAINT payload_locked_documents_rels_partners_fk FOREIGN KEY (partners_id) REFERENCES public.partners(id) ON DELETE CASCADE;



ALTER TABLE ONLY public.payload_locked_documents_rels
    ADD CONSTRAINT payload_locked_documents_rels_podcast_episodes_fk FOREIGN KEY (podcast_episodes_id) REFERENCES public.podcast_episodes(id) ON DELETE CASCADE;



ALTER TABLE ONLY public.payload_locked_documents_rels
    ADD CONSTRAINT payload_locked_documents_rels_posts_fk FOREIGN KEY (posts_id) REFERENCES public.posts(id) ON DELETE CASCADE;



ALTER TABLE ONLY public.payload_locked_documents_rels
    ADD CONSTRAINT payload_locked_documents_rels_redirects_fk FOREIGN KEY (redirects_id) REFERENCES public.redirects(id) ON DELETE CASCADE;



ALTER TABLE ONLY public.payload_locked_documents_rels
    ADD CONSTRAINT payload_locked_documents_rels_submissions_fk FOREIGN KEY (submissions_id) REFERENCES public.submissions(id) ON DELETE CASCADE;



ALTER TABLE ONLY public.payload_locked_documents_rels
    ADD CONSTRAINT payload_locked_documents_rels_tags_fk FOREIGN KEY (tags_id) REFERENCES public.tags(id) ON DELETE CASCADE;



ALTER TABLE ONLY public.payload_locked_documents_rels
    ADD CONSTRAINT payload_locked_documents_rels_users_fk FOREIGN KEY (users_id) REFERENCES public.users(id) ON DELETE CASCADE;



ALTER TABLE ONLY public.payload_preferences_rels
    ADD CONSTRAINT payload_preferences_rels_parent_fk FOREIGN KEY (parent_id) REFERENCES public.payload_preferences(id) ON DELETE CASCADE;



ALTER TABLE ONLY public.payload_preferences_rels
    ADD CONSTRAINT payload_preferences_rels_users_fk FOREIGN KEY (users_id) REFERENCES public.users(id) ON DELETE CASCADE;



ALTER TABLE ONLY public.podcast_episodes
    ADD CONSTRAINT podcast_episodes_image_id_media_id_fk FOREIGN KEY (image_id) REFERENCES public.media(id) ON DELETE SET NULL;



ALTER TABLE ONLY public.posts
    ADD CONSTRAINT posts_audio_id_media_id_fk FOREIGN KEY (audio_id) REFERENCES public.media(id) ON DELETE SET NULL;



ALTER TABLE ONLY public.posts
    ADD CONSTRAINT posts_created_by_id_users_id_fk FOREIGN KEY (created_by_id) REFERENCES public.users(id) ON DELETE SET NULL;



ALTER TABLE ONLY public.posts_extras_key_figures
    ADD CONSTRAINT posts_extras_key_figures_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.posts(id) ON DELETE CASCADE;



ALTER TABLE ONLY public.posts_extras_quick_read_points
    ADD CONSTRAINT posts_extras_quick_read_points_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.posts(id) ON DELETE CASCADE;



ALTER TABLE ONLY public.posts_extras_sections
    ADD CONSTRAINT posts_extras_sections_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.posts(id) ON DELETE CASCADE;



ALTER TABLE ONLY public.posts_extras_toc_labels
    ADD CONSTRAINT posts_extras_toc_labels_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.posts(id) ON DELETE CASCADE;



ALTER TABLE ONLY public.posts
    ADD CONSTRAINT posts_featured_image_id_media_id_fk FOREIGN KEY (featured_image_id) REFERENCES public.media(id) ON DELETE SET NULL;



ALTER TABLE ONLY public.posts
    ADD CONSTRAINT posts_meta_image_id_media_id_fk FOREIGN KEY (meta_image_id) REFERENCES public.media(id) ON DELETE SET NULL;



ALTER TABLE ONLY public.posts
    ADD CONSTRAINT posts_primary_category_id_categories_id_fk FOREIGN KEY (primary_category_id) REFERENCES public.categories(id) ON DELETE SET NULL;



ALTER TABLE ONLY public.posts_rels
    ADD CONSTRAINT posts_rels_authors_fk FOREIGN KEY (authors_id) REFERENCES public.authors(id) ON DELETE CASCADE;



ALTER TABLE ONLY public.posts_rels
    ADD CONSTRAINT posts_rels_categories_fk FOREIGN KEY (categories_id) REFERENCES public.categories(id) ON DELETE CASCADE;



ALTER TABLE ONLY public.posts_rels
    ADD CONSTRAINT posts_rels_parent_fk FOREIGN KEY (parent_id) REFERENCES public.posts(id) ON DELETE CASCADE;



ALTER TABLE ONLY public.posts_rels
    ADD CONSTRAINT posts_rels_posts_fk FOREIGN KEY (posts_id) REFERENCES public.posts(id) ON DELETE CASCADE;



ALTER TABLE ONLY public.posts_rels
    ADD CONSTRAINT posts_rels_tags_fk FOREIGN KEY (tags_id) REFERENCES public.tags(id) ON DELETE CASCADE;



ALTER TABLE ONLY public.redirects_rels
    ADD CONSTRAINT redirects_rels_pages_fk FOREIGN KEY (pages_id) REFERENCES public.pages(id) ON DELETE CASCADE;



ALTER TABLE ONLY public.redirects_rels
    ADD CONSTRAINT redirects_rels_parent_fk FOREIGN KEY (parent_id) REFERENCES public.redirects(id) ON DELETE CASCADE;



ALTER TABLE ONLY public.redirects_rels
    ADD CONSTRAINT redirects_rels_posts_fk FOREIGN KEY (posts_id) REFERENCES public.posts(id) ON DELETE CASCADE;



ALTER TABLE ONLY public.site_settings
    ADD CONSTRAINT site_settings_logo_id_media_id_fk FOREIGN KEY (logo_id) REFERENCES public.media(id) ON DELETE SET NULL;



ALTER TABLE ONLY public.site_settings
    ADD CONSTRAINT site_settings_logo_light_id_media_id_fk FOREIGN KEY (logo_light_id) REFERENCES public.media(id) ON DELETE SET NULL;



ALTER TABLE ONLY public.site_settings
    ADD CONSTRAINT site_settings_share_image_id_media_id_fk FOREIGN KEY (share_image_id) REFERENCES public.media(id) ON DELETE SET NULL;



ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_author_id_authors_id_fk FOREIGN KEY (author_id) REFERENCES public.authors(id) ON DELETE SET NULL;



ALTER TABLE ONLY public.users_roles
    ADD CONSTRAINT users_roles_parent_fk FOREIGN KEY (parent_id) REFERENCES public.users(id) ON DELETE CASCADE;



ALTER TABLE ONLY public.users_sessions
    ADD CONSTRAINT users_sessions_parent_id_fk FOREIGN KEY (_parent_id) REFERENCES public.users(id) ON DELETE CASCADE;



ALTER TABLE public._pages_v ENABLE ROW LEVEL SECURITY;


ALTER TABLE public._posts_v ENABLE ROW LEVEL SECURITY;


ALTER TABLE public._posts_v_rels ENABLE ROW LEVEL SECURITY;


ALTER TABLE public._posts_v_version_extras_key_figures ENABLE ROW LEVEL SECURITY;


ALTER TABLE public._posts_v_version_extras_quick_read_points ENABLE ROW LEVEL SECURITY;


ALTER TABLE public._posts_v_version_extras_sections ENABLE ROW LEVEL SECURITY;


ALTER TABLE public._posts_v_version_extras_toc_labels ENABLE ROW LEVEL SECURITY;


ALTER TABLE public.about_page ENABLE ROW LEVEL SECURITY;


ALTER TABLE public.about_page_mission_stats ENABLE ROW LEVEL SECURITY;


ALTER TABLE public.about_page_team_people ENABLE ROW LEVEL SECURITY;


ALTER TABLE public.about_page_why_items ENABLE ROW LEVEL SECURITY;


ALTER TABLE public.advertise_page ENABLE ROW LEVEL SECURITY;


ALTER TABLE public.advertise_page_how_items ENABLE ROW LEVEL SECURITY;


ALTER TABLE public.advertise_page_options_items ENABLE ROW LEVEL SECURITY;


ALTER TABLE public.advertise_page_roles_items ENABLE ROW LEVEL SECURITY;


ALTER TABLE public.advertise_page_why_items ENABLE ROW LEVEL SECURITY;


ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;


ALTER TABLE public.authors ENABLE ROW LEVEL SECURITY;


ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;


ALTER TABLE public.contributors ENABLE ROW LEVEL SECURITY;


ALTER TABLE public.homepage ENABLE ROW LEVEL SECURITY;


ALTER TABLE public.homepage_advertise_items ENABLE ROW LEVEL SECURITY;


ALTER TABLE public.homepage_rels ENABLE ROW LEVEL SECURITY;


ALTER TABLE public.homepage_topics ENABLE ROW LEVEL SECURITY;


ALTER TABLE public.media ENABLE ROW LEVEL SECURITY;


ALTER TABLE public.navigation ENABLE ROW LEVEL SECURITY;


ALTER TABLE public.navigation_family ENABLE ROW LEVEL SECURITY;


ALTER TABLE public.navigation_items ENABLE ROW LEVEL SECURITY;


ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;


ALTER TABLE public.page_texts ENABLE ROW LEVEL SECURITY;


ALTER TABLE public.pages ENABLE ROW LEVEL SECURITY;


ALTER TABLE public.partners ENABLE ROW LEVEL SECURITY;


ALTER TABLE public.payload_jobs ENABLE ROW LEVEL SECURITY;


ALTER TABLE public.payload_jobs_log ENABLE ROW LEVEL SECURITY;


ALTER TABLE public.payload_kv ENABLE ROW LEVEL SECURITY;


ALTER TABLE public.payload_locked_documents ENABLE ROW LEVEL SECURITY;


ALTER TABLE public.payload_locked_documents_rels ENABLE ROW LEVEL SECURITY;


ALTER TABLE public.payload_migrations ENABLE ROW LEVEL SECURITY;


ALTER TABLE public.payload_preferences ENABLE ROW LEVEL SECURITY;


ALTER TABLE public.payload_preferences_rels ENABLE ROW LEVEL SECURITY;


ALTER TABLE public.podcast_episodes ENABLE ROW LEVEL SECURITY;


ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;


ALTER TABLE public.posts_extras_key_figures ENABLE ROW LEVEL SECURITY;


ALTER TABLE public.posts_extras_quick_read_points ENABLE ROW LEVEL SECURITY;


ALTER TABLE public.posts_extras_sections ENABLE ROW LEVEL SECURITY;


ALTER TABLE public.posts_extras_toc_labels ENABLE ROW LEVEL SECURITY;


ALTER TABLE public.posts_rels ENABLE ROW LEVEL SECURITY;


ALTER TABLE public.redirects ENABLE ROW LEVEL SECURITY;


ALTER TABLE public.redirects_rels ENABLE ROW LEVEL SECURITY;


ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;


ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;


ALTER TABLE public.tags ENABLE ROW LEVEL SECURITY;


ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;


ALTER TABLE public.users_roles ENABLE ROW LEVEL SECURITY;


ALTER TABLE public.users_sessions ENABLE ROW LEVEL SECURITY;



