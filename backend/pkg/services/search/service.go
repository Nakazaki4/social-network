package search

func GetSearchResults(userID int64, q, searchType string) ([]any, error) {
	var results []any
	var err error

	switch searchType {
	case "users":
		results, err = SearchUsers(q, userID)
	case "groups":
		results, err = SearchGroups(q, userID)
	case "posts":
		results, err = SearchPosts(q, userID)
	}

	if err != nil {
		return nil, err
	}

	if results == nil {
		results = make([]any, 0)
	}
	return results, nil
}
