# runtime

Client interface to the runtime.

The user of the runtime should be able to:

* Identify the user
* Organising: manage workspaces, folders, most recent pads
* Syncing:
  * Receiving remote changes
  * Sending local changes
* Persistence:
  * Load a pad
  * Save a pad
  * Know if a pad has been fully synced with the back-end
* Remote presence while editing a pad
  * Inform the user of the identity of the users editing the pad
  * Inform the user of other users' cursor positions
  * Inform the user of other users'
* Computation
  * Ask to parse type-check a pad. Get the errors with block and location of each error encountered.
  * Ask for a given value on a given line in a given block. Get informed about both the type and the result value.


## Import

```js
import { DeciRuntime } from '@decipad/runtime';
```

## API

All values are provided as a subscription, calling the observer provided by the client.

### Runtime lifecycle

```js
// Create the runtime
const actorId: string = ...
const deci = new DeciRuntime(actorId)

// ...

// !IMPORTANT! Stop the runtime when you don't need it more

deci.stop() // stops all observables / subjects / subscriptions
```


### Identify

You need to hook it to your session provider:

```js
const session: Session = ...

deci.setSession(session)
```

### Workspaces

#### List workspaces

```js
import { Observer, Subscription } from 'rxjs';

const workspaceList : Observable<Workspace[]> = deci.workspaces.list();
const listObserver = {
  next: (list: Workspace[]) => { console.log('new list', list) },
  error: (err: Error) => { console.error(err) }
}
const subscription : Subscription = workspaceList.subscribe(listObserver);

// ...

subscription.unsubscribe()
````

#### Create workspace

```js
import { nanoid } from 'nanoid'

const permission: Permission = {
  id: nanoid(),
  role: `user:${user.id}`,
  isOwner: true,
  canRead: true,
  canWrite: true
}

const workspace : Workspace = {
  id: nanoid(),
  name,
  permissions: [permission],
  ...
};
await deci.workspaces.create(workspace);
````

#### Update workspace

You can pass an id of the workspace and an object with the properties that you want to change:

```js
await deci.workspaces.update(id, { name: 'new workspace name'})
```

#### Delete workspace

```js
await deci.workspaces.delete(workspace.id);
```

### Folders

#### List folders

```js
import { Observer, Subscription } from 'rxjs';

const workspaceId = workspace.id
const folderList : Observable<Folder[]> = deci.folders.listChildrenOf(workspaceId);
const listObserver = {
  next: (list: Folder[]) => { console.log('new folder list', list) },
  error: (err: Error) => { console.error(err) }
}
const subscription : Subscription = folderList.subscribe(listObserver);

// ...

subscription.unsubscribe()
````

#### Create folder

```js
import { nanoid } from 'nanoid'

const permission: Permission = {
  id: nanoid(),
  role: `user:${user.id}`,
  isOwner: true,
  canRead: true,
  canWrite: true
}

const folder : Folder = {
  id: nanoid(),
  workspaceId: workspace.id,
  name,
  permissions: [permission],
  ...
};
await deci.folders.create(folder);
```

#### Update folder

You can pass an id of the folder and an object with the properties that you want to change:


```js
await deci.folders.update(id, { name: 'new folder name'})
```

#### Moving a folder

You can move a folder to another workspace while at the same time updating other properties:

```js
const newFolderProps = {
  name: 'new folder name',
  workspaceId: newWorkspaceId
}
const newPositionInNewWorkspace = 2 // defaults to 0

await deci.folders.update(oldWorkspaceId, folderId, newFolderProps, newPositionInNewWorkspace)
```

If the only thing you want is to move a folder without updating any other prop, you can simply:

```js
await deci.folders.move(sourceWorkspaceId, folderId, targetWorkspaceId, insertAtPos /* default = 0 */)
```


#### Delete folder

```js
await deci.workspaces.delete(workspace.id, folder.id);
```

### Pads

#### List pads

You can list all the pads directly inside a workspace:

```js
const padList : Observable<Pad[]> = deci.pads.listChildrenOf(workspace.id)
const padListObserver = {
  next: (list: Pad[]) => { console.log('new pad list', list) },
  error: (err: Error) => { console.error(err) }
}
const subscription : Subscription = padList.subscribe(padListObserver)

// ...

subscription.unsubscribe()
```

You can also list a pad inside a folder:

```js
const padList : Observable<Pad[]> = deci.pads.listChildrenOf(workspace.id, folder.id)

// etc..
```

#### Create pad

```js
const pad = {
  id: nanoid(),
  name: 'Some name',
  workspaceId: workspace.id,
  folderId: folder.id,
  lastUpdatedAt: new Date()
}

await deci.pads.create(pad)
```

#### Update a pad

You can partially update the properties of a pad:

```js
const newPadProps = { name: 'new pad name' }

setSaving(true)
try {
  await deci.pads.update(id, newPadProps)
} catch (err) {
  showAnErrorMessage(err.message)
} finally {
  setSaving(false)
}
````

### Loading a pad metadata:

```js
({ padId }) => {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [value, setValue] = useState(null)

  useEffect(() => {
    const observable = deci.pads.pad(padId)

    const sub = return observable.subscribe(({ loading, error, data }) => {
      setLoading(loading)
      setError(error)
      setValue(data)
    })

    return sub.unsubscribe.bind(sub)
  }, [padId])
}
````

### Save a pad



#### Moving a pad

You can move a pad to another folder while at the same time updating other properties:

```js
const newPadProps = {
  name: 'new pad name',
  folderId: newFolderId,
  workspaceId: newWorkspaceId
}
const newPositionInNewFolder = 2 // defaults to 0

await deci.pads.update(padId, newPadProps, newPositionInNewFolder)
```

If the only thing you want is to move a pad without updating any other prop, you can simply:

```js
await deci.pads.move(padId, targetWorkspaceId, targetFolderId, insertAtPos /* default = 0 */)
```

#### Remove a pad

```js
await deci.pads.remove(padId)
```

#### Editing a pad's contents

```js
const editorModel = deci.pads.editor(padId)
const value = editorModel.getValue() // put this as initial value of the UI editor

const subscription = editorModel.slateOps().subscribe((slateOp) => {
  // insert into UI editor
})

// also send slate operations that represent changes of the UI editor:
uiEditor.on('change', () => editorModel.sendSlateOps(uiEditor.operations))

// ...

subscription.unsubscribe()

editorModel.stop() // important to release resources
````

### Evaluating a pad

```js
const editorModel = deci.pads.editor(padId)

const result = await editorModel.valueAt('block id', lineNumber)
```

result is a ComputationResult:

```js
{
  type: Type | TableType | undefined
  value: Interpreter.Result | undefined
  errors: ComputationError[]
}
````

## Running unit tests

Run `nx test runtime` to execute the unit tests via [Jest](https://jestjs.io).
