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
  
<Card title="" img="https://user-images.githubusercontent.com/12210180/174125641-c3561433-51fa-4d66-825e-df9dfb28811d.png" notebook="personal" description=""></Card>


<Card title="" img="https://user-images.githubusercontent.com/12210180/174125641-c3561433-51fa-4d66-825e-df9dfb28811d.png" notebook="business" description=""></Card>

</gridContainer>

