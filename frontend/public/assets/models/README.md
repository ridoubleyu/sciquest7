# Expedition model assets

## sciquest7-explorer.glb.gz.b64

This file is a base64-encoded, gzip-compressed glTF 2.0 binary (GLB). It is decoded by the Expedition scene loader before it is passed to Three.js `GLTFLoader`.

The asset is an original, low-poly character rig created for SciQuest7. It contains a stylized explorer model, separately addressable backpack and mentor accessories, PBR material factors, and three animation clips:

- `Idle`
- `Walk`
- `Interact`

The same geometry is used for the player and Mentor Raka. Runtime material variants recolor the clothing and selectively show the backpack or mentor hat/scarf. If WebGL, gzip decompression, or asset loading is unavailable, the existing procedural character remains as a graceful fallback.

## License

The original model and its embedded material data are dedicated to the public domain under **CC0 1.0 Universal**. No Kenney or Quaternius files are included in this asset; it was authored specifically for this project.

See [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/) for the license text.
