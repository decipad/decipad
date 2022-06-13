---
sidebar_position: 300
---

# Hobbies Notebooks


export const Card =({children,title,description,img,notebook}) => (
  <a href={notebook} style={{textDecoration: "none", height: "auto", width: "49%", marginBottom: "15px"}}> <div class="card" style={{
  borderRadius: "3px",
  height: "100%",
  backgroundColor: "var(--ifm-code-background)"}
  }>
  <div >
<img src={img} />
  <div style={{padding: "5px 25px 20px 25px"}}>
    <b>{title}</b>
    <br></br>
      <span style={{marginTop: "5px", display: "block", fontSize: "0.8em", lineHeight: "1.5em"}} >{description}</span>
  </div>
</div>
</div>
</a>
);

<gridContainer style= {{  
display: "flex",
flex: "0 1 calc(25% - 1em)",
   justifyContent: "space-between",
   flexWrap: "wrap",
  }}>

<Card title="What size should my skis be?" img="https://user-images.githubusercontent.com/12210180/172910684-8a5af739-dc6d-4904-980e-52aa651e01ae.png" notebook="https://alpha.decipad.com/n/-What-size-skis-do-I-need-%3AHAxnPfO0e4H9MHoig3zFG?secret=VDoYnnowEi8imsPqvUyWT" description="Going to the mountains? Use this model to learn how to calculate your perfect ski size"></Card>

</gridContainer>


---

# Didn't find what you need?

Let's build it!

Talk to us on [Discord](https://discord.com/invite/HwDMqwbGmc) or use the feedback button on your notebook.

