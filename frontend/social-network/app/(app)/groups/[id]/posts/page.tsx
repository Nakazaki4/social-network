import { JSX } from "react";
import { NewPost } from "@/features/newPost";
import { postsService } from "@/features/posts";
import { Feed } from "@/features/posts/Feed";
import styles from "@/styles/app.module.css"


export default async function PostPage({ params }): Promise<JSX.Element> {
  const { id } = await params;
  const groupId = Number(id)

  const posts = await postsService.getGroupFeed(groupId, { page: 1, limit: 20 })
  return (
    <>
      <div className={styles.secondSection}>
        <NewPost groupId={groupId} />
        <Feed initialPosts={posts} />
      </div>
    </>
  );
}

