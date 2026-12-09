// Sets a custom Finder/Dock icon on a file or app.
// Usage: osascript -l JavaScript seticon.js <image.png> <target>
ObjC.import('AppKit');

function run(argv) {
  var image = $.NSImage.alloc.initWithContentsOfFile(argv[0]);
  if (image.isNil()) {
    throw new Error('Could not read the image ' + argv[0]);
  }
  var ok = $.NSWorkspace.sharedWorkspace.setIconForFileOptions(image, argv[1], 0);
  if (!ok) {
    throw new Error('Could not set the icon on ' + argv[1]);
  }
  return 'ok';
}
