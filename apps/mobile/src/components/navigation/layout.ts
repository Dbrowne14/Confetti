// Shared measurements for the floating tab bar, so screens can leave room
// for it at the bottom of their scroll content.
export const TAB_BAR_HEIGHT = 68;
export const TAB_BAR_SIDE = 12; // from the screen's left and right edges
export const ADD_BUTTON_SIZE = 60;
// The blurred strip behind the bar, from the bottom of the screen.
export const TAB_BAR_BACKDROP_HEIGHT = 170;

// From the bottom of the screen to the bottom of the bar: 30, as in the
// design, or more where the system's bottom inset is taller (Android
// three-button navigation), so the bar never covers it.
export const getTabBarBottom = (bottomInset: number) => Math.max(30, bottomInset - 4);

// Bottom padding for a tab screen's scroll content, so its last item can
// scroll fully clear of the bar.
export const getTabBarClearance = (bottomInset: number) =>
  getTabBarBottom(bottomInset) + TAB_BAR_HEIGHT + 16;
