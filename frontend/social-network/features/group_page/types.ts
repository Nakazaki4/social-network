// types.ts
// Local types for group_page

export type GroupPage = {
  // add fields
};

export type GroupMember = {
  user_id: number;
  full_name: string;
  role: string;
  joined_at: string;
};

export type GroupMembersResponse = {
  Limit: number;
  group_id: number;
  members: GroupMember[];
};

export type Event = {
  event_id: number;
  title: string;
  description: string;
  startAt: string; // ISO string
  endAt: string;   // ISO string
  location: string;
  created_by: number;
  created_at: string;
};


export type RsvpResponse = {
  message: string;
};

export type IsmemebrResponse = {
    message: boolean;
};



export type EventRsvpResponse = {
  going_count: number;
  notgoing_count: number;
  ami_going: boolean;
};

export type GroupEventsResponse = {
  group_id: number;
  events: Event[];
};

export type Group = {
  groupId: number;
  title: string;
  chatId: number;
  description: string;
  avatarId: number;
  creatorId: number;
  memberCount: number;
  createdAt: string;
  status: 'declined' | 'accepted' | 'pending'; // membership status
  events: Event[];
};

export type GroupsResponse = {
    limit: number;
    totalGroups: number;
    groups: Group[];
};


export type CreateGroupPayload = {
  title: string;
  description: string;
  avatarId: number | null;
};

export type JoinGroupResponse = {
  message: string;
  groupId: number;
  status: 'pending' | 'accepted'; // Add other statuses if needed
};


export interface MediaUploadResponse {
  mediaId: number;
  mediaPath: string;
  fileType: string;
  uploadedAt: string;
}

