package search

func GetSearchResults(userID int64, q, searchType string, page int64) ([]any, error) {
	var results []any
	var err error

	offset := (page - 1) * 10

	switch searchType {
	case "users":
		results, err = SearchUsers(q, userID, offset)
	case "groups":
		results, err = SearchGroups(q, userID, offset)
	case "posts":
		results, err = SearchPosts(q, userID, offset)
	}

	if err != nil {
		return nil, err
	}

	if results == nil {
		results = make([]any, 0)
	}
	return results, nil
}
