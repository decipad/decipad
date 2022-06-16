---
sidebar_position: 300
---

# Gallery

We've created a collection of example notebooks to inspire your imagination. 

Make a copy any of these notebooks with the `Duplicate` button to quick-start your own model.

export const Card =({children,title,description,img,notebook}) => (
  <a href={notebook} style={{textDecoration: "none", height: "auto", width: "49%"}}> <div class="card" style={{
  borderRadius: "3px",
  backgroundColor: "var(--ifm-code-background)"}
  }>
  <div >
<img src={img} />
</div>
</div>
</a>
);

## Subjects

<gridContainer style= {{  
display: "flex",
flex: "0 1 calc(25% - 1em)",
   justifyContent: "space-between",
   flexWrap: "wrap",
  }}>

<Card title="" img="https://user-images.githubusercontent.com/12210180/162471244-15b6b5ba-5ed3-45ee-a6e0-475d1b018053.png" notebook="https://alpha.decipad.com/n/-Decode-F-I-R-E-%3AD8PUgXa8VQxoCIWi7Tq4A?secret=JTq7qfP3q_qbNGsYAm_Uu" description=""></Card>


<Card title="" img="https://user-images.githubusercontent.com/12210180/162471244-15b6b5ba-5ed3-45ee-a6e0-475d1b018053.png" notebook="https://alpha.decipad.com/n/-Subscription-Tracker%3Awy0DuDrADXjoUOsW59iTc?secret=DpImmwlNWuLdw4XYUhldd" description=""></Card>

</gridContainer>

