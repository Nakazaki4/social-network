package search

import (
	"database/sql"
	"social/pkg/config"
	"social/pkg/utils"
)

func SearchUsers(q string, viewerID, offset int64) ([]any, error) {
	var query string
	var args []interface{}

	if q == "" {
		query = `SELECT
					u.id,
					u.nickname,
					u.first_name,
					u.last_name,
					u.avatar_id,
					u.privacy,
					f.status,
					COALESCE(cs.followers_count, 0),
					COALESCE(cs.followees_count, 0),
					COALESCE(cs.posts_count, 0),
					(SELECT c.id
					 FROM chats c
					 INNER JOIN chat_participants cp1 ON c.id = cp1.chat_id
					 INNER JOIN chat_participants cp2 ON c.id = cp2.chat_id
					 WHERE c.group_id IS NULL
					   AND c.status = 'active'
					   AND cp1.user_id = ?
					   AND cp2.user_id = u.id
					 LIMIT 1) AS chat_id
		         FROM users u
		         LEFT JOIN follows f ON f.followed_id = u.id AND f.follower_id = ?
				 LEFT JOIN counters cs ON cs.entity_type = 'user' AND cs.entity_id = u.id
				 ORDER BY u.id DESC
		         LIMIT 10
				 OFFSET ?`
		args = []interface{}{viewerID, viewerID, offset}
	} else {
		searchKeyword := "%" + q + "%"
		query = QUERY_GET_SEARCH_USER
		args = []interface{}{viewerID, viewerID, searchKeyword, searchKeyword, searchKeyword, searchKeyword, offset}
	}

	rows, err := config.DB.Query(query, args...)
	if err != nil {
		utils.SQLiteErrorTarget(err, query)
		return nil, err
	}
	defer rows.Close()

	var results []any
	for rows.Next() {
		var res UserSearchResult

		err := rows.Scan(&res.ID, &res.Username, &res.Firstname, &res.Lastname,
			&res.AvatarId, &res.Privacy, &res.Status,
			&res.FollowersCount, &res.FolloweesCount, &res.PostsCount, &res.ChatId)
		if err != nil {
			utils.SQLiteErrorTarget(err, "searchUsers (scan)")
			return nil, err
		}
		results = append(results, res)
	}
	return results, nil
}

func SearchGroups(q string, userId int64, offset int64) ([]any, error) {
	var query string
	var args []interface{}

	if q == "" {
		query = `SELECT g.id, g.title, g.description, g.avatar_id, g.creator_id
             FROM groups g
			 ORDER BY g.id DESC
             LIMIT 10
			 OFFSET ?
			 `
		args = []interface{}{offset}
	} else {
		searchTerm := "%" + q + "%"
		query = QUERY_GET_SEARCH_GROUP
		args = []interface{}{searchTerm, searchTerm, userId, offset}
	}

	rows, err := config.DB.Query(query, args...)
	if err != nil {
		utils.SQLiteErrorTarget(err, query)
		return nil, err
	}
	defer rows.Close()

	var results []any
	for rows.Next() {
		var res GroupSearchResult

		err := rows.Scan(&res.ID, &res.Name, &res.Description, &res.AvatarId, &res.CreatorId)
		if err != nil {
			utils.SQLiteErrorTarget(err, "searchGroups (scan)")
			return nil, err
		}

		err = config.DB.QueryRow(SELECT_MEMBER_STATUS_BY_USER, res.ID, userId).Scan(&res.Status)
		if err != nil {
			if err == sql.ErrNoRows {
				res.Status = "no_status"
			} else {
				utils.SQLiteErrorTarget(err, "searchGroups (scan)")
				return nil, err
			}
		}
		// Get member count from counters table
		err = config.DB.QueryRow(`SELECT COALESCE(followers_count, 0) FROM counters WHERE entity_type = 'group' AND entity_id = ?`, res.ID).Scan(&res.MemberCount)
		if err != nil {
			res.MemberCount = 0 // Default to 0 if no counter exists
		}

		results = append(results, res)
	}
	return results, nil
}

func SearchPosts(q string, searcherID, offset int64) ([]any, error) {
	var query string
	var args []interface{}

	if q == "" {
		query = `
			SELECT
				p.id,
				p.author_id,
				p.content,
				p.privacy,
				p.group_id,
				p.created_at,
				p.updated_at,
				u.nickname AS author_nickname,
				u.first_name AS author_first_name,
				u.last_name AS author_last_name
			FROM posts p
			JOIN users u ON p.author_id = u.id
			LEFT JOIN follows f ON p.author_id = f.followed_id AND f.follower_id = ? AND f.status = 'accepted'
			LEFT JOIN post_allowed_viewers pav ON p.id = pav.post_id AND pav.user_id = ?
			LEFT JOIN group_members gm ON p.group_id = gm.group_id AND gm.user_id = ? AND gm.status = 'accepted'
			WHERE (
				p.privacy = 'public'
				OR p.author_id = ?
				OR (p.privacy = 'followers' AND f.follower_id IS NOT NULL)
				OR (p.privacy = 'private' AND pav.user_id IS NOT NULL)
				OR (p.privacy = 'group' AND gm.user_id IS NOT NULL)
			)
			GROUP BY p.id
			ORDER BY p.created_at DESC
			LIMIT 10
			OFFSET ?
			`
		args = []interface{}{searcherID, searcherID, searcherID, searcherID, offset}
	} else {
		contentSearch := "%" + q + "%"
		query = QUERY_GET_SEARCH_POST
		args = []interface{}{searcherID, searcherID, contentSearch, contentSearch, contentSearch, contentSearch, searcherID, offset}
	}

	rows, err := config.DB.Query(query, args...)
	if err != nil {
		utils.SQLiteErrorTarget(err, query)
		return nil, err
	}
	defer rows.Close()

	var results []any
	for rows.Next() {
		var res PostSearchResult

		err := rows.Scan(&res.ID, &res.AuthorId, &res.Content, &res.Privacy, &res.GroupId,
			&res.CreatedAt, &res.UpdatedAt, &res.AuthorNickname, &res.AuthorFirstName, &res.AuthorLastName)
		if err != nil {
			utils.SQLiteErrorTarget(err, "searchPosts (scan)")
			return nil, err
		}

		// Get media IDs
		mediaRows, err := config.DB.Query(`SELECT media_id FROM post_media WHERE post_id = ? ORDER BY ordinal`, res.ID)
		if err == nil {
			defer mediaRows.Close()
			for mediaRows.Next() {
				var mediaId int64
				if err := mediaRows.Scan(&mediaId); err == nil {
					res.MediaIds = append(res.MediaIds, mediaId)
				}
			}
		}
		if res.MediaIds == nil {
			res.MediaIds = []int64{}
		}

		// Set default values
		res.Stats.ReactionCount = 0
		res.Stats.CommentCount = 0
		res.IsLikedByUser = false

		results = append(results, res)
	}
	return results, nil
}
