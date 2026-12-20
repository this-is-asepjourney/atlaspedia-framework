import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
  increment,
  Timestamp,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import type { BookmarkRecord, ForumCategory, ForumPostRecord, ForumReplyRecord } from '../types/game';

function toMs(val: unknown): number {
  if (val instanceof Timestamp) return val.toMillis();
  if (typeof val === 'number') return val;
  return Date.now();
}

function makeDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  return `${prefix}-${Date.now()}-${rand}`;
}

export function sanitizeText(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

export async function fetchForumPosts(maxCount = 40): Promise<ForumPostRecord[]> {
  const path = 'forum_posts';
  try {
    const q = query(
      collection(db, path),
      where('isPublic', '==', true),
      limit(maxCount),
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          gameId: String(data.gameId || ''),
          category: (data.category as ForumCategory) || 'diskusi',
          title: String(data.title || ''),
          body: String(data.body || ''),
          authorId: String(data.authorId || ''),
          authorName: String(data.authorName || 'Pemain'),
          isPublic: Boolean(data.isPublic),
          likesCount: Number(data.likesCount || 0),
          repliesCount: Number(data.repliesCount || 0),
          createdAtMs: toMs(data.createdAt),
          updatedAtMs: toMs(data.updatedAt),
        };
      })
      .sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch (error) {
    console.warn('Gagal memuat postingan forum dari server:', error);
    return [];
  }
}

export async function createForumPost(input: {
  gameId: string;
  category: ForumCategory;
  title: string;
  body: string;
}): Promise<ForumPostRecord> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Silakan masuk terlebih dahulu untuk membuat diskusi.');
  }
  const title = sanitizeText(input.title, 140);
  const body = sanitizeText(input.body, 4000);
  const gameId = sanitizeText(input.gameId, 64).replace(/[^a-zA-Z0-9_-]/g, '');
  const authorName = sanitizeText(user.displayName || user.email?.split('@')[0] || 'Pemain', 80);

  if (title.length < 4) throw new Error('Judul minimal 4 karakter.');
  if (body.length < 10) throw new Error('Isi diskusi minimal 10 karakter.');
  if (!gameId) throw new Error('Pilih paket game terlebih dahulu.');

  const postId = makeDocId('post');
  const path = `forum_posts/${postId}`;
  try {
    await setDoc(doc(db, 'forum_posts', postId), {
      gameId,
      category: input.category,
      title,
      body,
      authorId: user.uid,
      authorName,
      isPublic: true,
      likesCount: 0,
      repliesCount: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    const now = Date.now();
    return {
      id: postId,
      gameId,
      category: input.category,
      title,
      body,
      authorId: user.uid,
      authorName,
      isPublic: true,
      likesCount: 0,
      repliesCount: 0,
      createdAtMs: now,
      updatedAtMs: now,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteForumPost(postId: string): Promise<void> {
  const path = `forum_posts/${postId}`;
  try {
    await deleteDoc(doc(db, 'forum_posts', postId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchReplies(postId: string): Promise<ForumReplyRecord[]> {
  const path = `forum_posts/${postId}/replies`;
  try {
    const q = query(
      collection(db, 'forum_posts', postId, 'replies'),
      where('isPublic', '==', true),
      limit(100),
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          postId: String(data.postId || postId),
          body: String(data.body || ''),
          authorId: String(data.authorId || ''),
          authorName: String(data.authorName || 'Pemain'),
          isPublic: Boolean(data.isPublic),
          createdAtMs: toMs(data.createdAt),
        };
      })
      .sort((a, b) => a.createdAtMs - b.createdAtMs);
  } catch (error) {
    console.warn('Gagal memuat balasan:', error);
    return [];
  }
}

export async function createForumReply(postId: string, rawBody: string): Promise<ForumReplyRecord> {
  const user = auth.currentUser;
  if (!user) throw new Error('Silakan masuk terlebih dahulu untuk membalas.');
  const body = sanitizeText(rawBody, 2000);
  if (body.length < 2) throw new Error('Balasan minimal 2 karakter.');
  const authorName = sanitizeText(user.displayName || user.email?.split('@')[0] || 'Pemain', 80);

  const replyId = makeDocId('rep');
  const path = `forum_posts/${postId}/replies/${replyId}`;
  try {
    const batch = writeBatch(db);
    batch.set(doc(db, 'forum_posts', postId, 'replies', replyId), {
      postId,
      body,
      authorId: user.uid,
      authorName,
      isPublic: true,
      createdAt: serverTimestamp(),
    });
    batch.update(doc(db, 'forum_posts', postId), {
      repliesCount: increment(1),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
    return {
      id: replyId,
      postId,
      body,
      authorId: user.uid,
      authorName,
      isPublic: true,
      createdAtMs: Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function checkUserLikedPost(postId: string): Promise<boolean> {
  const user = auth.currentUser;
  if (!user) return false;
  try {
    const snap = await getDoc(doc(db, 'forum_posts', postId, 'likes', user.uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function togglePostLike(postId: string, currentlyLiked: boolean): Promise<boolean> {
  const user = auth.currentUser;
  if (!user) throw new Error('Silakan masuk untuk menyukai diskusi.');
  const path = `forum_posts/${postId}/likes/${user.uid}`;
  try {
    const batch = writeBatch(db);
    const likeRef = doc(db, 'forum_posts', postId, 'likes', user.uid);
    const postRef = doc(db, 'forum_posts', postId);
    if (currentlyLiked) {
      batch.delete(likeRef);
      batch.update(postRef, {
        likesCount: increment(-1),
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(likeRef, {
        userId: user.uid,
        postId,
        createdAt: serverTimestamp(),
      });
      batch.update(postRef, {
        likesCount: increment(1),
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
    return !currentlyLiked;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchUserBookmarks(userId: string): Promise<BookmarkRecord[]> {
  const path = `users/${userId}/bookmarks`;
  try {
    const q = query(
      collection(db, 'users', userId, 'bookmarks'),
      where('userId', '==', userId),
      limit(100),
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        userId: String(data.userId || userId),
        itemType: (data.itemType as BookmarkRecord['itemType']) || 'guide',
        itemId: String(data.itemId || d.id),
        gameId: String(data.gameId || ''),
        title: String(data.title || ''),
        subtitle: String(data.subtitle || ''),
        createdAtMs: toMs(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveUserBookmark(
  userId: string,
  item: Omit<BookmarkRecord, 'id' | 'userId' | 'createdAtMs'>,
): Promise<BookmarkRecord> {
  const safeId = `${item.itemType}-${item.itemId}`.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 120);
  const path = `users/${userId}/bookmarks/${safeId}`;
  try {
    await setDoc(doc(db, 'users', userId, 'bookmarks', safeId), {
      userId,
      itemType: item.itemType,
      itemId: item.itemId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 120),
      gameId: item.gameId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64),
      title: sanitizeText(item.title, 140),
      subtitle: sanitizeText(item.subtitle || '', 160),
      createdAt: serverTimestamp(),
    });
    return {
      id: safeId,
      userId,
      itemType: item.itemType,
      itemId: item.itemId,
      gameId: item.gameId,
      title: sanitizeText(item.title, 140),
      subtitle: sanitizeText(item.subtitle || '', 160),
      createdAtMs: Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function removeUserBookmark(userId: string, bookmarkId: string): Promise<void> {
  const path = `users/${userId}/bookmarks/${bookmarkId}`;
  try {
    await deleteDoc(doc(db, 'users', userId, 'bookmarks', bookmarkId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
