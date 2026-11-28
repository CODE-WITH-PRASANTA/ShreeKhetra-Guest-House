import React, { useEffect, useState, useCallback } from "react";
import Breadcrumb from "../../Components/Breadcrumb/Breadcrumb";
import NewsSidebar from "../../Components/NewsSidebar/NewsSidebar";
import { API_BASE } from "../../config/api";

const News = () => {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchBlogs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/blogs?status=published`);
      const data = await res.json();
      if (res.ok && Array.isArray(data.blogs)) {
        setBlogs(data.blogs);
      } else {
        setBlogs([]);
      }
    } catch {
      setBlogs([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBlogs();
  }, [fetchBlogs]);

  return (
    <div>
      <Breadcrumb
        title="News & Blog"
        subtitle="Stories, travel guides, temple tips and updates from ShreeKhetra Guest House."
      />
      <NewsSidebar blogs={blogs} loading={loading} />
    </div>
  );
};

export default News;
