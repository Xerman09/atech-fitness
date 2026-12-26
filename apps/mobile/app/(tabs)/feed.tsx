import React from "react";
import { ActivityFeedList } from "../../src/components/ActivityFeedList";

export default function FeedTabScreen(): React.JSX.Element {
  return <ActivityFeedList initialFilter="All" showPersonalSummary={true} />;
}
