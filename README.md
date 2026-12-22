# Rivendell

[Play the real-time sequence](https://zhxx1987.github.io/astra-rivendell/) · [Download the scene code](https://zhxx1987.github.io/astra-rivendell/source.zip)

One prompt asked Astra 6.3 to imagine Rivendell. Using the Atlantis modelling tools, Astra wrote the code for the valley, from the stone arches over the river to the ferns along its banks. The scene geometry was built in code without Blender or generative 3D.

The 25-shot sequence runs in your browser. Follow the camera from the lake to the rooftops as daylight shifts, rain falls and the valley freezes. **Drag anywhere in the scene** to pause the score and explore from the current viewpoint. Click **Play** to return to the shot and resume the music. Press **A** to hear the valley without the score.

## Before you play

Use desktop Google Chrome with WebGPU and hardware acceleration enabled. The browser runs the scene and material programs locally. Decoding can take several minutes on the first visit. Leave this tab open while the progress bar fills. When **Play sequence** appears, put on headphones to hear the river and forest change with the camera.

## Explore the code

* [Scene source](source.zip) contains the original Atlantis authoring modules, the assembly script, camera timeline and sound and waterfall settings.
* [Browser build](recipe.zip) contains the scene program and the Atlantis surface and material functions it uses. Three compact doorway charts preserve mesh connectivity and visibility samples for the fixed architecture.
* [Worker](worker.js) downloads Pyodide 0.27.7 and NumPy 2.0.2 from jsDelivr, verifies them against the build and runs the program locally with [numerical kernels](nodes.js). It sends generated material pixels, mesh buffers and instance transforms to the WebGPU player.
* [Player notices](assets/player.js.LEGAL.txt) and [runtime sources](vendor/SOURCES.txt) accompany this distribution.
* Of the eight loading views, The golden arcade and The verge blend a depth-tested wireframe with the shaded view. The other six show the fully shaded scene. The player blends selected Opus excerpts of long ambient recordings into continuous soundscapes. Short events stay intact. The score is **风筝越过钟楼 V2**.

## Preview locally

Serve the extracted site directory over HTTP on your computer.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open [the local player](http://127.0.0.1:8000/) in Chrome. Keep an internet connection for the Python runtime and the [separate audio bank](https://github.com/zhxx1987/astra-rivendell-audio). The complete score must download, pass its integrity check and be ready for playback before the sequence starts. If the music is interrupted during loading, use **Retry music** to keep the generated scene. To host the same audio files elsewhere, update the `rivendell-audio` URL in `index.html`.
