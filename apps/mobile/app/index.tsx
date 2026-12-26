import React from "react";
import { Redirect } from "expo-router";

export default function IndexRedirect(): React.JSX.Element {
  return <Redirect href="/(tabs)/feed" />;
}
