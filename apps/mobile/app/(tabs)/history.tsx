import React from "react";
import { ActivityFeedList } from "../../src/components/ActivityFeedList";

export default function HistoryTabScreen(): React.JSX.Element {
  return <ActivityFeedList initialFilter="Walks" showPersonalSummary={false} />;
}
