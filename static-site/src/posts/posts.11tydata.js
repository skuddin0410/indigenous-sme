export default {
  layout: "layouts/post.njk",
  eleventyComputed: {
    permalink: (data) => data.permalink || `/${data.page.fileSlug}/`,
  },
};
